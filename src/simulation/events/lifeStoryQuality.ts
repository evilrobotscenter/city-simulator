import { getAllLifeEvents } from "./lifeEventStore";
import { getAllLifeStories } from "./lifeStoryStore";
import {
    getLifeStoryGroupingCategory,
    type LifeStoryGroupingCategory,
} from "./lifeStoryBuilder";

export type LifeStoryQualityIssueCode =
    | "mixed_categories"
    | "unrepresented_event";

export interface LifeStoryQualityIssue {
    code: LifeStoryQualityIssueCode;
    storyId?: string;
    eventId?: string;
    categories?: ReadonlyArray<LifeStoryGroupingCategory>;
    message: string;
}

export interface LifeStoryQualityReport {
    checkedStories: number;
    checkedArchiveEvents: number;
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
    const events = getAllLifeEvents();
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
            if (!event) continue;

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

    return {
        checkedStories: automaticStories.length,
        checkedArchiveEvents: events.length,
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
        `Предупреждений: ${report.issues.length}`,
    ];

    if (report.issues.length > 0) {
        lines.push("");

        for (const issue of report.issues) {
            const label = issue.code === "mixed_categories"
                ? "Смешаны тематические категории"
                : "Событие не включено в автоматические истории";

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
