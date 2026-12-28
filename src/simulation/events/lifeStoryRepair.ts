import { getAllLifeEvents } from "./lifeEventStore";
import { buildLifeStoriesForEvent, type LifeStoryBuildResult } from "./lifeStoryBuilder";
import { inspectLifeStoryDiagnostics, type LifeStoryDiagnosticsReport } from "./lifeStoryDiagnostics";
import { previewLifeStoryRepair } from "./lifeStoryRepairPreview";
import {
    getLifeStoryById,
    removeLifeEventFromStory,
    removeLifeStory,
    withLifeStoryStoreTransaction,
} from "./lifeStoryStore";

export type LifeStoryRepairStatus =
    | "applied"
    | "no_changes"
    | "blocked"
    | "rolled_back";

export interface LifeStoryRepairReport {
    eventsProcessed: number;
    storiesCreated: number;
    storiesUpdated: number;
    storiesMerged: number;
    completenessIssuesBefore: number;
    completenessIssuesAfter: number;
    completenessIssuesResolved: number;
    qualityIssuesRemaining: number;
    coverageBefore: number;
    coverageAfter: number;
    retractedReferencesRemoved: number;
    automaticStoriesRemoved: number;
}

export interface LifeStoryRepairResult {
    status: LifeStoryRepairStatus;
    before: LifeStoryDiagnosticsReport;
    after: LifeStoryDiagnosticsReport;
    eventsProcessed: number;
    buildResults: ReadonlyArray<LifeStoryBuildResult>;
    report: LifeStoryRepairReport;
    errorMessage?: string;
}

function createRepairReport(
    before: LifeStoryDiagnosticsReport,
    after: LifeStoryDiagnosticsReport,
    eventsProcessed: number,
    buildResults: ReadonlyArray<LifeStoryBuildResult>,
    retractedReferencesRemoved = 0,
    automaticStoriesRemoved = 0,
): LifeStoryRepairReport {
    const createdIds = new Set(
        buildResults.flatMap((result) => result.createdStoryIds),
    );
    const mergedIds = new Set(
        buildResults.flatMap((result) => result.mergedStoryIds),
    );
    const updatedIds = new Set(
        buildResults.flatMap((result) => result.updatedStoryIds),
    );

    return {
        eventsProcessed,
        storiesCreated: createdIds.size,
        storiesUpdated: [...updatedIds].filter((id) => !mergedIds.has(id)).length,
        storiesMerged: mergedIds.size,
        completenessIssuesBefore: before.completeness.issues.length,
        completenessIssuesAfter: after.completeness.issues.length,
        completenessIssuesResolved: Math.max(
            0,
            before.completeness.issues.length - after.completeness.issues.length,
        ),
        qualityIssuesRemaining: after.quality.issues.length,
        coverageBefore: before.completeness.coveragePercent,
        coverageAfter: after.completeness.coveragePercent,
        retractedReferencesRemoved,
        automaticStoriesRemoved,
    };
}

function createEmptyRepairReport(
    before: LifeStoryDiagnosticsReport,
    after: LifeStoryDiagnosticsReport,
): LifeStoryRepairReport {
    return createRepairReport(before, after, 0, []);
}

/**
 * Применяет дополнения автоматических историй и удаляет ссылки на отозванные
 * события из автоматических историй по плану предварительного просмотра.
 * Если после очистки автоматическая история остаётся без событий, она удаляется.
 * Ручные и сюжетные истории не изменяются.
 *
 * При ошибках целостности операция блокируется. Все изменения историй и
 * перенаправлений выполняются в одной транзакции. Если операция ухудшает
 * целостность или полноту покрытия, изменения откатываются.
 */
export function repairLifeStories(): LifeStoryRepairResult {
    const preview = previewLifeStoryRepair();
    const before = preview.diagnostics;

    if (!before.integrity.isValid) {
        return {
            status: "blocked",
            before,
            after: before,
            eventsProcessed: 0,
            buildResults: [],
            report: createEmptyRepairReport(before, before),
            errorMessage:
                "Ремонт заблокирован: сначала необходимо устранить ошибки целостности жизненных историй.",
        };
    }

    if (preview.assignments.length === 0 && preview.retractedReferences.length === 0) {
        return {
            status: "no_changes",
            before,
            after: before,
            eventsProcessed: 0,
            buildResults: [],
            report: createEmptyRepairReport(before, before),
        };
    }

    const affectedEventIds = new Set(
        preview.assignments.map((assignment) => assignment.eventId),
    );
    const affectedEvents = getAllLifeEvents().filter((event) =>
        affectedEventIds.has(event.id),
    );

    try {
        const transactionResult = withLifeStoryStoreTransaction(() => {
            let automaticStoriesRemoved = 0;

            for (const reference of preview.retractedReferences) {
                const story = getLifeStoryById(reference.storyId);
                if (!story || !story.eventIds.includes(reference.eventId)) continue;

                if (story.eventIds.length === 1) {
                    if (removeLifeStory(story.id)) automaticStoriesRemoved += 1;
                } else {
                    removeLifeEventFromStory(story.id, reference.eventId);
                }
            }

            const buildResults = affectedEvents.map((event) =>
                buildLifeStoriesForEvent(event.id),
            );
            const after = inspectLifeStoryDiagnostics();

            if (!after.integrity.isValid) {
                throw new Error(
                    "Ремонт создал ошибки целостности; все изменения отменены.",
                );
            }

            if (
                after.completeness.coveredAssignments <
                    before.completeness.coveredAssignments ||
                after.completeness.incompleteEvents >
                    before.completeness.incompleteEvents
            ) {
                throw new Error(
                    "Ремонт ухудшил полноту жизненных историй; все изменения отменены.",
                );
            }

            if (after.quality.issues.length > before.quality.issues.length) {
                throw new Error(
                    "Ремонт увеличил число замечаний качества; все изменения отменены.",
                );
            }

            return {
                buildResults,
                after,
                retractedReferencesRemoved: preview.retractedReferences.length,
                automaticStoriesRemoved,
            };
        });

        return {
            status: "applied",
            before,
            after: transactionResult.after,
            eventsProcessed: affectedEvents.length,
            buildResults: transactionResult.buildResults,
            report: createRepairReport(
                before,
                transactionResult.after,
                affectedEvents.length,
                transactionResult.buildResults,
                transactionResult.retractedReferencesRemoved,
                transactionResult.automaticStoriesRemoved,
            ),
        };
    } catch (error) {
        const after = inspectLifeStoryDiagnostics();

        return {
            status: "rolled_back",
            before,
            after,
            eventsProcessed: 0,
            buildResults: [],
            report: createEmptyRepairReport(before, after),
            errorMessage: error instanceof Error
                ? error.message
                : "Неизвестная ошибка при ремонте жизненных историй.",
        };
    }
}

/** Формирует читаемую сводку по уже выполненному ремонту. */
export function formatLifeStoryRepairReport(
    result: LifeStoryRepairResult,
): string {
    const report = result.report;
    const lines = [
        "=== ОТЧЁТ О РЕМОНТЕ ЖИЗНЕННЫХ ИСТОРИЙ ===",
        "",
        `Статус: ${result.status}`,
        `Обработано событий: ${report.eventsProcessed}`,
        `Создано историй: ${report.storiesCreated}`,
        `Дополнено историй: ${report.storiesUpdated}`,
        `Объединено историй: ${report.storiesMerged}`,
        `Удалено ссылок на отозванные события: ${report.retractedReferencesRemoved}`,
        `Удалено пустых автоматических историй: ${report.automaticStoriesRemoved}`,
        "",
        `Замечаний полноты до ремонта: ${report.completenessIssuesBefore}`,
        `Устранено замечаний полноты: ${report.completenessIssuesResolved}`,
        `Осталось замечаний полноты: ${report.completenessIssuesAfter}`,
        `Полнота покрытия: ${report.coverageBefore.toFixed(2)}% → ${report.coverageAfter.toFixed(2)}%`,
        `Оставшихся замечаний качества: ${report.qualityIssuesRemaining}`,
    ];

    if (result.errorMessage) {
        lines.push("", `Причина: ${result.errorMessage}`);
    }

    return lines.join("\n");
}
