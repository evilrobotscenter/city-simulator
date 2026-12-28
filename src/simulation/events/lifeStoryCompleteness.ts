import { getAllLifeEvents } from "./lifeEventStore";
import { getAllLifeStories } from "./lifeStoryStore";
import { isRelationshipLifeEventType } from "./lifeStoryMerge";
import { getLifeStoryGroupingCategory } from "./lifeStoryBuilder";

export type LifeStoryCompletenessIssueCode =
    | "missing_individual_coverage"
    | "missing_shared_coverage";

export interface LifeStoryCompletenessIssue {
    code: LifeStoryCompletenessIssueCode;
    eventId: string;
    participantIds: ReadonlyArray<string>;
    message: string;
}

export interface LifeStoryCompletenessReport {
    checkedArchiveEvents: number;
    checkedAutomaticStories: number;
    expectedAssignments: number;
    coveredAssignments: number;
    incompleteEvents: number;
    coveragePercent: number;
    issues: ReadonlyArray<LifeStoryCompletenessIssue>;
}

/**
 * Проверяет, попали ли архивные события во все истории, которые ожидаются
 * правилами группировки builder.
 *
 * Индивидуальные события должны присутствовать в тематической автоматической
 * истории каждого участника. События отношений должны присутствовать в одной
 * общей автоматической истории, содержащей всех участников события.
 *
 * Длина истории и промежутки между событиями не оцениваются: архив хранит
 * только значимые события, а не непрерывную хронику каждого дня.
 *
 * Функция только читает хранилища и не исправляет найденные проблемы.
 */
export function inspectLifeStoryCompleteness(): LifeStoryCompletenessReport {
    const events = getAllLifeEvents().filter((event) => event.status === "active");
    const allStories = getAllLifeStories();
    const automaticStories = allStories.filter(
        (story) => story.origin === "automatic",
    );
    const eventsById = new Map(events.map((event) => [event.id, event]));
    const issues: LifeStoryCompletenessIssue[] = [];

    let expectedAssignments = 0;
    let coveredAssignments = 0;
    let incompleteEvents = 0;

    for (const event of events) {
        if (isRelationshipLifeEventType(event.type)) {
            expectedAssignments += 1;

            const hasCompleteSharedStory = automaticStories.some((story) => {
                if (!story.eventIds.includes(event.id)) return false;

                const storyIsRelationshipOnly = story.eventIds.every((eventId) => {
                    const storyEvent = eventsById.get(eventId);
                    return storyEvent !== undefined &&
                        isRelationshipLifeEventType(storyEvent.type);
                });

                return storyIsRelationshipOnly &&
                    event.participantIds.every((participantId) =>
                        story.participantIds.includes(participantId),
                    );
            });

            if (hasCompleteSharedStory) {
                coveredAssignments += 1;
            } else {
                incompleteEvents += 1;
                issues.push({
                    code: "missing_shared_coverage",
                    eventId: event.id,
                    participantIds: [...event.participantIds],
                    message:
                        `Событие отношений "${event.id}" не включено в одну общую автоматическую историю со всеми участниками: ${event.participantIds.join(", ")}.`,
                });
            }

            continue;
        }

        const category = getLifeStoryGroupingCategory(event.type);
        const missingParticipantIds: string[] = [];

        for (const participantId of event.participantIds) {
            expectedAssignments += 1;

            const hasIndividualStory = automaticStories.some((story) => {
                if (
                    !story.participantIds.includes(participantId) ||
                    !story.eventIds.includes(event.id)
                ) {
                    return false;
                }

                return story.eventIds.every((eventId) => {
                    const storyEvent = eventsById.get(eventId);
                    return storyEvent !== undefined &&
                        getLifeStoryGroupingCategory(storyEvent.type) === category;
                });
            });

            if (hasIndividualStory) {
                coveredAssignments += 1;
            } else {
                missingParticipantIds.push(participantId);
            }
        }

        if (missingParticipantIds.length > 0) {
            incompleteEvents += 1;
            issues.push({
                code: "missing_individual_coverage",
                eventId: event.id,
                participantIds: missingParticipantIds,
                message:
                    `Событие "${event.id}" отсутствует в тематической автоматической истории следующих участников: ${missingParticipantIds.join(", ")}.`,
            });
        }
    }

    return {
        checkedArchiveEvents: events.length,
        checkedAutomaticStories: automaticStories.length,
        expectedAssignments,
        coveredAssignments,
        incompleteEvents,
        coveragePercent: expectedAssignments === 0
            ? 100
            : Math.round((coveredAssignments / expectedAssignments) * 10000) / 100,
        issues,
    };
}

/** Формирует текстовый отчёт из готового результата диагностики. */
export function formatLifeStoryCompletenessReport(
    report: LifeStoryCompletenessReport,
): string {
    const lines = [
        "=== ПРОВЕРКА ПОЛНОТЫ ЖИЗНЕННЫХ ИСТОРИЙ ===",
        "",
        `Проверено событий архива: ${report.checkedArchiveEvents}`,
        `Проверено автоматических историй: ${report.checkedAutomaticStories}`,
        `Ожидаемых включений событий: ${report.expectedAssignments}`,
        `Корректных включений: ${report.coveredAssignments}`,
        `Полнота покрытия: ${report.coveragePercent.toFixed(2)}%`,
        `Событий с неполным покрытием: ${report.incompleteEvents}`,
    ];

    if (report.issues.length > 0) {
        lines.push("");

        for (const issue of report.issues) {
            const label = issue.code === "missing_individual_coverage"
                ? "Не хватает индивидуальной истории"
                : "Не хватает общей истории отношений";
            lines.push(`[ПРЕДУПРЕЖДЕНИЕ] ${label}. ${issue.message}`);
        }
    }

    lines.push(
        "",
        report.issues.length === 0
            ? "Результат: все события представлены в ожидаемых историях."
            : "Результат: обнаружены события с неполным покрытием.",
    );

    return lines.join("\n");
}
