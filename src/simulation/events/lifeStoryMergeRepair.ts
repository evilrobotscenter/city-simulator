import { getLifeEventById } from "./lifeEventStore";
import {
    inspectLifeStoryDiagnostics,
    type LifeStoryDiagnosticsReport,
} from "./lifeStoryDiagnostics";
import { previewLifeStoryMergeRepair } from "./lifeStoryMergeRepairPreview";
import {
    addLifeEventToStory,
    addLifeStoryParticipant,
    getLifeStoryById,
    resolveLifeStoryId,
    withLifeStoryStoreTransaction,
} from "./lifeStoryStore";
import { mergeLifeStoriesForLinkingEvent } from "./lifeStoryMerge";

export type LifeStoryMergeRepairStatus =
    | "applied"
    | "no_changes"
    | "blocked"
    | "rolled_back";

export interface LifeStoryMergeRepairResult {
    status: LifeStoryMergeRepairStatus;
    before: LifeStoryDiagnosticsReport;
    after: LifeStoryDiagnosticsReport;
    pairsMerged: number;
    linkingEventsProcessed: number;
    redirectedStoryIds: ReadonlyArray<string>;
    errorMessage?: string;
}

/**
 * Применяет предварительно проверенные объединения автоматических историй
 * отношений. Все объединения и перенаправления ID выполняются одной
 * транзакцией; ручные и сюжетные истории не затрагиваются.
 */
export function repairLifeStoryMerges(): LifeStoryMergeRepairResult {
    const preview = previewLifeStoryMergeRepair();
    const before = preview.diagnostics;

    if (preview.status === "blocked") {
        return {
            status: "blocked",
            before,
            after: before,
            pairsMerged: 0,
            linkingEventsProcessed: 0,
            redirectedStoryIds: [],
            errorMessage:
                "Объединение историй заблокировано: сначала необходимо устранить ошибки целостности.",
        };
    }

    if (preview.status === "no_changes") {
        return {
            status: "no_changes",
            before,
            after: before,
            pairsMerged: 0,
            linkingEventsProcessed: 0,
            redirectedStoryIds: [],
        };
    }

    try {
        const transactionResult = withLifeStoryStoreTransaction(() => {
            let pairsMerged = 0;
            let linkingEventsProcessed = 0;
            const redirectedStoryIds: string[] = [];

            for (const pair of preview.candidatePairs) {
                const [firstStoryId, secondStoryId] = pair.storyIds;
                let pairWasMerged = false;

                for (const eventId of pair.linkingEventIds) {
                    const firstCurrentId = resolveLifeStoryId(firstStoryId);
                    const secondCurrentId = resolveLifeStoryId(secondStoryId);

                    if (firstCurrentId !== secondCurrentId && !pairWasMerged) {
                        const mergeResult = mergeLifeStoriesForLinkingEvent(
                            eventId,
                            firstCurrentId,
                            secondCurrentId,
                        );

                        if (!mergeResult.alreadyMerged) {
                            pairWasMerged = true;
                            pairsMerged += 1;
                            if (mergeResult.redirectedStoryId) {
                                redirectedStoryIds.push(
                                    mergeResult.redirectedStoryId,
                                );
                            }
                        }
                    } else {
                        const currentStory = getLifeStoryById(firstCurrentId);

                        if (!currentStory) {
                            throw new Error(
                                `История "${firstCurrentId}" исчезла во время объединения.`,
                            );
                        }

                        const event = getLifeEventById(eventId);
                        if (!event) {
                            throw new Error(
                                `Связывающее событие "${eventId}" не найдено.`,
                            );
                        }

                        if (!currentStory.eventIds.includes(eventId)) {
                            addLifeEventToStory(currentStory.id, eventId);
                        }

                        for (const participantId of event.participantIds) {
                            const refreshedStory = getLifeStoryById(currentStory.id);
                            if (
                                refreshedStory &&
                                !refreshedStory.participantIds.includes(participantId)
                            ) {
                                addLifeStoryParticipant(
                                    refreshedStory.id,
                                    participantId,
                                );
                            }
                        }
                    }

                    linkingEventsProcessed += 1;
                }

                const resolvedFirstId = resolveLifeStoryId(firstStoryId);
                const resolvedSecondId = resolveLifeStoryId(secondStoryId);
                if (resolvedFirstId !== resolvedSecondId) {
                    throw new Error(
                        `Не удалось объединить истории "${firstStoryId}" и "${secondStoryId}".`,
                    );
                }
            }

            const after = inspectLifeStoryDiagnostics();
            if (!after.integrity.isValid) {
                throw new Error(
                    "Объединение создало ошибки целостности; все изменения отменены.",
                );
            }

            const unmergedBefore = before.quality.issues.filter(
                (issue) => issue.code === "unmerged_relationship_stories",
            ).length;
            const unmergedAfter = after.quality.issues.filter(
                (issue) => issue.code === "unmerged_relationship_stories",
            ).length;

            if (unmergedAfter >= unmergedBefore) {
                throw new Error(
                    "Объединение не уменьшило число не объединённых историй отношений; все изменения отменены.",
                );
            }

            if (after.quality.issues.length > before.quality.issues.length) {
                throw new Error(
                    "Объединение увеличило общее число замечаний качества; все изменения отменены.",
                );
            }

            return {
                after,
                pairsMerged,
                linkingEventsProcessed,
                redirectedStoryIds,
            };
        });

        return {
            status: "applied",
            before,
            after: transactionResult.after,
            pairsMerged: transactionResult.pairsMerged,
            linkingEventsProcessed: transactionResult.linkingEventsProcessed,
            redirectedStoryIds: transactionResult.redirectedStoryIds,
        };
    } catch (error) {
        return {
            status: "rolled_back",
            before,
            after: inspectLifeStoryDiagnostics(),
            pairsMerged: 0,
            linkingEventsProcessed: 0,
            redirectedStoryIds: [],
            errorMessage: error instanceof Error
                ? error.message
                : "Неизвестная ошибка при объединении жизненных историй.",
        };
    }
}

/** Формирует отчёт о применении объединения автоматических историй. */
export function formatLifeStoryMergeRepairResult(
    result: LifeStoryMergeRepairResult,
): string {
    const countIssues = (report: LifeStoryDiagnosticsReport) =>
        report.quality.issues.filter(
            (issue) => issue.code === "unmerged_relationship_stories",
        ).length;

    const lines = [
        "=== ОТЧЁТ ОБ ОБЪЕДИНЕНИИ ЖИЗНЕННЫХ ИСТОРИЙ ===",
        "",
        `Статус: ${result.status}`,
        `Объединено пар историй: ${result.pairsMerged}`,
        `Обработано связывающих событий: ${result.linkingEventsProcessed}`,
        `Необъединённых пар до ремонта: ${countIssues(result.before)}`,
        `Необъединённых пар после ремонта: ${countIssues(result.after)}`,
        `Создано перенаправлений старых ID: ${result.redirectedStoryIds.length}`,
        `Ошибок целостности после ремонта: ${result.after.integrity.issues.length}`,
    ];

    if (result.errorMessage) {
        lines.push("", `Причина: ${result.errorMessage}`);
    }

    return lines.join("\n");
}
