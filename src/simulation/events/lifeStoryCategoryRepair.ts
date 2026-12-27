import { getAllLifeEvents } from "./lifeEventStore";
import {
    buildLifeStoriesForEvent,
    type LifeStoryBuildResult,
} from "./lifeStoryBuilder";
import {
    inspectLifeStoryDiagnostics,
    type LifeStoryDiagnosticsReport,
} from "./lifeStoryDiagnostics";
import { previewLifeStoryCategoryRepair } from "./lifeStoryCategoryRepairPreview";
import {
    getAllLifeStories,
    removeLifeStory,
    withLifeStoryStoreTransaction,
} from "./lifeStoryStore";

export type LifeStoryCategoryRepairStatus =
    | "applied"
    | "no_changes"
    | "blocked"
    | "rolled_back";

export interface LifeStoryCategoryRepairResult {
    status: LifeStoryCategoryRepairStatus;
    before: LifeStoryDiagnosticsReport;
    after: LifeStoryDiagnosticsReport;
    storiesRemoved: number;
    eventsProcessed: number;
    buildResults: ReadonlyArray<LifeStoryBuildResult>;
    errorMessage?: string;
}

/**
 * Удаляет только смешанные автоматические истории и восстанавливает их
 * содержимое через штатный builder. Архив событий не меняется.
 *
 * Все изменения хранилища историй выполняются транзакционно. Ручные и
 * сюжетные истории не удаляются и не перестраиваются.
 */
export function repairLifeStoryCategories(): LifeStoryCategoryRepairResult {
    const preview = previewLifeStoryCategoryRepair();
    const before = preview.diagnostics;

    if (preview.status === "blocked") {
        return {
            status: "blocked",
            before,
            after: before,
            storiesRemoved: 0,
            eventsProcessed: 0,
            buildResults: [],
            errorMessage:
                "Исправление категорий заблокировано: сначала необходимо устранить ошибки целостности.",
        };
    }

    if (preview.status === "no_changes") {
        return {
            status: "no_changes",
            before,
            after: before,
            storiesRemoved: 0,
            eventsProcessed: 0,
            buildResults: [],
        };
    }

    const mixedStoryIds = preview.mixedStories.map((story) => story.storyId);
    const affectedEventIds = new Set(
        preview.eventsToRebuild.map((event) => event.eventId),
    );
    const affectedEvents = getAllLifeEvents().filter((event) =>
        affectedEventIds.has(event.id),
    );

    try {
        const transactionResult = withLifeStoryStoreTransaction(() => {
            for (const storyId of mixedStoryIds) {
                const story = getAllLifeStories().find(
                    (candidate) => candidate.id === storyId,
                );

                if (!story || story.origin !== "automatic") {
                    throw new Error(
                        `Смешанная автоматическая история "${storyId}" изменилась до применения ремонта.`,
                    );
                }

                if (!removeLifeStory(storyId)) {
                    throw new Error(
                        `Не удалось удалить смешанную историю "${storyId}".`,
                    );
                }
            }

            const buildResults = affectedEvents.map((event) =>
                buildLifeStoriesForEvent(event.id),
            );
            const after = inspectLifeStoryDiagnostics();

            if (!after.integrity.isValid) {
                throw new Error(
                    "Исправление категорий создало ошибки целостности; все изменения отменены.",
                );
            }

            if (
                after.completeness.coveredAssignments <
                    before.completeness.coveredAssignments ||
                after.completeness.incompleteEvents >
                    before.completeness.incompleteEvents
            ) {
                throw new Error(
                    "Исправление категорий ухудшило полноту историй; все изменения отменены.",
                );
            }

            const mixedIssuesBefore = before.quality.issues.filter(
                (issue) => issue.code === "mixed_categories",
            ).length;
            const mixedIssuesAfter = after.quality.issues.filter(
                (issue) => issue.code === "mixed_categories",
            ).length;

            if (mixedIssuesAfter >= mixedIssuesBefore) {
                throw new Error(
                    "Исправление не уменьшило число смешанных категорий; все изменения отменены.",
                );
            }

            if (after.quality.issues.length > before.quality.issues.length) {
                throw new Error(
                    "Исправление увеличило общее число замечаний качества; все изменения отменены.",
                );
            }

            return { after, buildResults };
        });

        return {
            status: "applied",
            before,
            after: transactionResult.after,
            storiesRemoved: mixedStoryIds.length,
            eventsProcessed: affectedEvents.length,
            buildResults: transactionResult.buildResults,
        };
    } catch (error) {
        return {
            status: "rolled_back",
            before,
            after: inspectLifeStoryDiagnostics(),
            storiesRemoved: 0,
            eventsProcessed: 0,
            buildResults: [],
            errorMessage: error instanceof Error
                ? error.message
                : "Неизвестная ошибка при исправлении категорий жизненных историй.",
        };
    }
}

/** Формирует краткий отчёт о применении исправления категорий. */
export function formatLifeStoryCategoryRepairResult(
    result: LifeStoryCategoryRepairResult,
): string {
    const mixedBefore = result.before.quality.issues.filter(
        (issue) => issue.code === "mixed_categories",
    ).length;
    const mixedAfter = result.after.quality.issues.filter(
        (issue) => issue.code === "mixed_categories",
    ).length;

    const lines = [
        "=== ОТЧЁТ ОБ ИСПРАВЛЕНИИ КАТЕГОРИЙ ИСТОРИЙ ===",
        "",
        `Статус: ${result.status}`,
        `Удалено смешанных автоматических историй: ${result.storiesRemoved}`,
        `Повторно обработано событий: ${result.eventsProcessed}`,
        `Смешанных категорий до исправления: ${mixedBefore}`,
        `Смешанных категорий после исправления: ${mixedAfter}`,
        `Ошибки целостности после исправления: ${result.after.integrity.issues.length}`,
        `Замечания полноты после исправления: ${result.after.completeness.issues.length}`,
    ];

    if (result.errorMessage) {
        lines.push("", `Причина: ${result.errorMessage}`);
    }

    return lines.join("\n");
}
