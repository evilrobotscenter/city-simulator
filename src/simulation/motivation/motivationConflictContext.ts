/**
 * Временный фактор обстоятельств, влияющий на конкретный конфликт мотиваций.
 *
 * impact:
 *   положительное значение усиливает конфликт;
 *   отрицательное значение ослабляет конфликт;
 *   0 не меняет его.
 *
 * Значение трактуется как относительное изменение интенсивности в процентах.
 */
export interface MotivationConflictContextFactor {
    id: string;
    conflictRuleId: string;
    impact: number;
    description: string;
}

export type MotivationConflictContextFactorInput =
    MotivationConflictContextFactor;

/** Создаёт проверенную копию контекстного фактора. */
export function createMotivationConflictContextFactor(
    input: MotivationConflictContextFactorInput,
): MotivationConflictContextFactor {
    if (!input || typeof input !== "object") {
        throw new Error("Передан некорректный контекстный фактор конфликта.");
    }

    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У контекстного фактора должен быть непустой ID.");
    }

    if (
        typeof input.conflictRuleId !== "string" ||
        !input.conflictRuleId.trim()
    ) {
        throw new Error("У контекстного фактора должен быть указан ID правила конфликта.");
    }

    if (
        typeof input.impact !== "number" ||
        !Number.isFinite(input.impact) ||
        input.impact < -100 ||
        input.impact > 100
    ) {
        throw new Error("Влияние контекстного фактора должно быть от -100 до 100.");
    }

    if (
        typeof input.description !== "string" ||
        !input.description.trim()
    ) {
        throw new Error("У контекстного фактора должно быть описание.");
    }

    return {
        id: input.id.trim(),
        conflictRuleId: input.conflictRuleId.trim(),
        impact: input.impact,
        description: input.description.trim(),
    };
}

/** Проверяет набор факторов и запрещает повторяющиеся ID. */
export function createMotivationConflictContextFactorSet(
    factors: readonly MotivationConflictContextFactorInput[],
): MotivationConflictContextFactor[] {
    if (!Array.isArray(factors)) {
        throw new Error("Набор контекстных факторов должен быть массивом.");
    }

    const ids = new Set<string>();

    return factors.map((input) => {
        const factor = createMotivationConflictContextFactor(input);

        if (ids.has(factor.id)) {
            throw new Error(
                `ID контекстного фактора "${factor.id}" повторяется.`,
            );
        }

        ids.add(factor.id);
        return factor;
    });
}
