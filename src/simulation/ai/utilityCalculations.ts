import type {
    UtilityFactor,
} from "./utilityTypes";

/**
 * Рассчитывает взвешенную оценку полезности действия в диапазоне 0..100.
 *
 * Низкое значение фактора может использоваться как штраф:
 * например, высокая стоимость или риск уменьшают привлекательность действия.
 */
export function calculateUtilityScore(
    factors: readonly UtilityFactor[],
): number {
    if (!Array.isArray(factors)) {
        throw new Error("Факторы полезности должны быть массивом.");
    }

    let weightedTotal = 0;
    let totalWeight = 0;

    const usedIds = new Set<string>();

    for (const factor of factors) {
        if (
            typeof factor.id !== "string" ||
            !factor.id.trim()
        ) {
            throw new Error("У фактора полезности должен быть ID.");
        }

        if (usedIds.has(factor.id)) {
            throw new Error(
                `Фактор полезности с ID "${factor.id}" указан повторно.`,
            );
        }

        usedIds.add(factor.id);

        if (
            !Number.isFinite(factor.value) ||
            factor.value < 0 ||
            factor.value > 100
        ) {
            throw new Error(
                `Значение фактора "${factor.id}" должно быть в диапазоне от 0 до 100.`,
            );
        }

        if (
            !Number.isFinite(factor.weight) ||
            factor.weight < 0 ||
            factor.weight > 100
        ) {
            throw new Error(
                `Вес фактора "${factor.id}" должен быть в диапазоне от 0 до 100.`,
            );
        }

        weightedTotal += factor.value * factor.weight;
        totalWeight += factor.weight;
    }

    if (totalWeight === 0) {
        return 0;
    }

    return Math.round(
        (weightedTotal / totalWeight) * 100,
    ) / 100;
}
