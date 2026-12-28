import { getAllLifeEvents } from "./lifeEventStore";
import { getAllLifeStories } from "./lifeStoryStore";
import {
    hasDirectRelationshipLink,
    isRelationshipLifeEventType,
} from "./lifeStoryMerge";
import {
    getLifeStoryGroupingCategory,
    type LifeStoryGroupingCategory,
} from "./lifeStoryBuilder";

export type LifeStoryQualityIssueCode =
    | "mixed_categories"
    | "unrepresented_event"
    | "unmerged_relationship_stories";

export interface LifeStoryQualityIssue {
    code: LifeStoryQualityIssueCode;
    storyId?: string;
    eventId?: string;
    categories?: ReadonlyArray<LifeStoryGroupingCategory>;
    storyIds?: ReadonlyArray<string>;
    linkingEventIds?: ReadonlyArray<string>;
    message: string;
}

export interface LifeStoryQualityReport {
    checkedStories: number;
    checkedArchiveEvents: number;
    candidateMergePairs: number;
    issues: ReadonlyArray<LifeStoryQualityIssue>;
}

/**
 * Анализирует только автоматические истории.
 * Событие может законно входить в несколько историй (например, личные
 * истории каждого участника), поэтому повторные ссылки между историями
 * не считаются проблемой.
 *
 * Ручные и сюжетные истории не используются для подтверждения того,
 * что builder обработал событие из архива.
 */
export function inspectLifeStoryQuality(): LifeStoryQualityReport {
    const stories = getAllLifeStories();
    const events = getAllLifeEvents().filter((event) => event.status === "active");
    const automaticStories = stories.filter(
        (story) => story.origin === "automatic",
    );
    const issues: LifeStoryQualityIssue[] = [];
    const representedEventIds = new Set<string>();
    const eventsById = new Map(events.map((event) => [event.id, event]));

    for (const story of automaticStories) {
        const categories = new Set<LifeStoryGroupingCategory>();

        for (const eventId of story.eventIds) {
            const event = eventsById.get(eventId);
            if (!event || event.status === "retracted") continue;

            representedEventIds.add(eventId);
            categories.add(getLifeStoryGroupingCategory(event.type));
        }

        if (categories.size > 1) {
            const sortedCategories = [...categories].sort();

            issues.push({
                code: "mixed_categories",
                storyId: story.id,
                categories: sortedCategories,
                message:
                    `Автоматическая история "${story.id}" содержит события разных тематических категорий: ${sortedCategories.join(", ")}.`,
            });
        }
    }

    for (const event of events) {
        if (representedEventIds.has(event.id)) continue;

        issues.push({
            code: "unrepresented_event",
            eventId: event.id,
            message:
                `Событие "${event.id}" отсутствует во всех автоматических жизненных историях.`,
        });
    }

    const relationshipStories = automaticStories.filter((story) =>
        story.eventIds.every((eventId) => {
            const event = eventsById.get(eventId);
            return event !== undefined && isRelationshipLifeEventType(event.type);
        }),
    );
    let candidateMergePairs = 0;

    for (let firstIndex = 0; firstIndex < relationshipStories.length; firstIndex += 1) {
        for (
            let secondIndex = firstIndex + 1;
            secondIndex < relationshipStories.length;
            secondIndex += 1
        ) {
            const first = relationshipStories[firstIndex];
            const second = relationshipStories[secondIndex];
            const linkingEventIds = events
                .filter((event) => hasDirectRelationshipLink(event, first, second))
                .map((event) => event.id);

            if (linkingEventIds.length === 0) continue;

            candidateMergePairs += 1;
            issues.push({
                code: "unmerged_relationship_stories",
                storyIds: [first.id, second.id],
                linkingEventIds,
                message:
                    `Автоматические истории "${first.id}" и "${second.id}" могут быть объединены: найдено прямое связывающее событие (${linkingEventIds.join(", ")}).`,
            });
        }
    }

    return {
        checkedStories: automaticStories.length,
        checkedArchiveEvents: events.length,
        candidateMergePairs,
        issues,
    };
}

/** Формирует читаемый текстовый отчёт без повторного обращения к хранилищам. */
export function formatLifeStoryQualityReport(
    report: LifeStoryQualityReport,
): string {
    const lines = [
        "=== АНАЛИЗ КАЧЕСТВА ЖИЗНЕННЫХ ИСТОРИЙ ===",
        "",
        `Проверено автоматических историй: ${report.checkedStories}`,
        `Проверено событий архива: ${report.checkedArchiveEvents}`,
        `Кандидатов на объединение историй отношений: ${report.candidateMergePairs}`,
        `Предупреждений: ${report.issues.length}`,
    ];

    if (report.issues.length > 0) {
        lines.push("");

        for (const issue of report.issues) {
            const label = issue.code === "mixed_categories"
                ? "Смешаны тематические категории"
                : issue.code === "unrepresented_event"
                    ? "Событие не включено в автоматические истории"
                    : "Возможное объединение историй отношений";

            lines.push(`[ПРЕДУПРЕЖДЕНИЕ] ${label}. ${issue.message}`);
        }
    }

    lines.push(
        "",
        report.issues.length === 0
            ? "Результат: подозрительных ситуаций не обнаружено."
            : "Результат: обнаружены ситуации, требующие внимания.",
    );

    return lines.join("\n");
}
