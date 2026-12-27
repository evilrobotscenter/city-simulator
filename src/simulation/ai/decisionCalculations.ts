import {
    calculateUtilityBreakdown,
} from "./utilityCalculations";

import type {
    DecisionCandidate,
    DecisionResult,
    EvaluatedDecisionCandidate,
} from "./decisionTypes";

/**
 * Оценивает кандидатов и выбирает действие с максимальной полезностью.
 *
 * Для каждого кандидата сохраняется подробная расшифровка оценки.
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

        const breakdown = calculateUtilityBreakdown(candidate.factors);

        evaluated.push({
            id: candidate.id,
            ...breakdown,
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
