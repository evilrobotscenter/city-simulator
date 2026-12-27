import { getLifeEventById } from "./lifeEventStore";
import {
    inspectLifeStoryDiagnostics,
    type LifeStoryDiagnosticsReport,
} from "./lifeStoryDiagnostics";
import { getLifeStoryGroupingCategory } from "./lifeStoryBuilder";
import type { LifeStoryGroupingCategory } from "./lifeStoryBuilder";
import type { LifeStoryCompletenessIssue } from "./lifeStoryCompleteness";

export type LifeStoryRepairAssignmentType = "individual" | "shared";

export interface LifeStoryRepairAssignment {
    eventId: string;
    type: LifeStoryRepairAssignmentType;
    category: LifeStoryGroupingCategory;
    participantIds: ReadonlyArray<string>;
}

export interface LifeStoryRepairPreview {
    diagnostics: LifeStoryDiagnosticsReport;
    assignments: ReadonlyArray<LifeStoryRepairAssignment>;
    missingAssignments: number;
    affectedEvents: number;
    manualAndScriptStoriesWillBePreserved: true;
    changesApplied: false;
}

/**
 * Строит план безопасного дополнения автоматических жизненных историй.
 *
 * Использует только замечания проверки полноты. Целостность, смешанные
 * категории и кандидаты на объединение сами по себе не исправляются этим
 * планом. Функция только читает хранилища и никогда не меняет их.
 */
export function previewLifeStoryRepair(): LifeStoryRepairPreview {
    const diagnostics = inspectLifeStoryDiagnostics();
    const assignments: LifeStoryRepairAssignment[] = [];

    for (const issue of diagnostics.completeness.issues) {
        appendAssignmentsForIssue(issue, assignments);
    }

    return {
        diagnostics,
        assignments,
        missingAssignments: assignments.length,
        affectedEvents: new Set(assignments.map((item) => item.eventId)).size,
        manualAndScriptStoriesWillBePreserved: true,
        changesApplied: false,
    };
}

function appendAssignmentsForIssue(
    issue: LifeStoryCompletenessIssue,
    assignments: LifeStoryRepairAssignment[],
): void {
    const event = getLifeEventById(issue.eventId);

    if (!event) {
        throw new Error(
            `Невозможно подготовить ремонт: событие "${issue.eventId}" отсутствует в архиве.`,
        );
    }

    const category = getLifeStoryGroupingCategory(event.type);

    if (issue.code === "missing_individual_coverage") {
        for (const participantId of issue.participantIds) {
            assignments.push({
                eventId: event.id,
                type: "individual",
                category,
                participantIds: [participantId],
            });
        }
        return;
    }

    assignments.push({
        eventId: event.id,
        type: "shared",
        category,
        participantIds: [...event.participantIds],
    });
}
