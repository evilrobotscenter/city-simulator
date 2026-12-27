import { getAllLifeEvents } from "./lifeEventStore";
import { buildLifeStoriesForEvent, type LifeStoryBuildResult } from "./lifeStoryBuilder";
import { inspectLifeStoryDiagnostics, type LifeStoryDiagnosticsReport } from "./lifeStoryDiagnostics";
import { previewLifeStoryRepair } from "./lifeStoryRepairPreview";
import { withLifeStoryStoreTransaction } from "./lifeStoryStore";

export type LifeStoryRepairStatus =
    | "applied"
    | "no_changes"
    | "blocked"
    | "rolled_back";

export interface LifeStoryRepairResult {
    status: LifeStoryRepairStatus;
    before: LifeStoryDiagnosticsReport;
    after: LifeStoryDiagnosticsReport;
    eventsProcessed: number;
    buildResults: ReadonlyArray<LifeStoryBuildResult>;
    errorMessage?: string;
}

/**
 * Применяет только те дополнения автоматических историй, которые обнаружил
 * предварительный просмотр. Ручные и сюжетные истории builder не изменяет.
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
            errorMessage:
                "Ремонт заблокирован: сначала необходимо устранить ошибки целостности жизненных историй.",
        };
    }

    if (preview.assignments.length === 0) {
        return {
            status: "no_changes",
            before,
            after: before,
            eventsProcessed: 0,
            buildResults: [],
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

            return { buildResults, after };
        });

        return {
            status: "applied",
            before,
            after: transactionResult.after,
            eventsProcessed: affectedEvents.length,
            buildResults: transactionResult.buildResults,
        };
    } catch (error) {
        return {
            status: "rolled_back",
            before,
            after: inspectLifeStoryDiagnostics(),
            eventsProcessed: 0,
            buildResults: [],
            errorMessage: error instanceof Error
                ? error.message
                : "Неизвестная ошибка при ремонте жизненных историй.",
        };
    }
}
