import {
    calculateUtilityScore,
} from "./utilityCalculations";

import type {
    DecisionCandidate,
    DecisionResult,
    EvaluatedDecisionCandidate,
} from "./decisionTypes";

/**
 * Оценивает кандидатов и выбирает действие с максимальной полезностью.
 *
 * При равных оценках побеждает кандидат, который раньше указан
 * во входном массиве. Это обеспечивает предсказуемый результат.
 *
 * Функция ничего не исполняет и не изменяет состояние персонажа.
 */
export function chooseBestAction(
    candidates: readonly DecisionCandidate[],
): DecisionResult {
    if (!Array.isArray(candidates)) {
        throw new Error("Кандидаты на действие должны быть массивом.");
    }

    const usedIds = new Set<string>();
    const evaluated: EvaluatedDecisionCandidate[] = [];

    for (const candidate of candidates) {
        if (
            typeof candidate.id !== "string" ||
            !candidate.id.trim()
        ) {
            throw new Error("У кандидата на действие должен быть ID.");
        }

        if (usedIds.has(candidate.id)) {
            throw new Error(
                `Кандидат на действие с ID "${candidate.id}" указан повторно.`,
            );
        }

        usedIds.add(candidate.id);

        evaluated.push({
            id: candidate.id,
            score: calculateUtilityScore(candidate.factors),
        });
    }

    let selected: EvaluatedDecisionCandidate | null = null;

    for (const candidate of evaluated) {
        if (selected === null || candidate.score > selected.score) {
            selected = candidate;
        }
    }

    return {
        selected,
        candidates: evaluated,
    };
}
