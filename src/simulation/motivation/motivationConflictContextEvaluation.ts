import type { EvaluatedMotivationConflict } from "./motivationConflictEvaluation";
import {
    createMotivationConflictContextFactorSet,
    type MotivationConflictContextFactor,
} from "./motivationConflictContext";

/** Результат оценки конфликта с учётом текущих обстоятельств. */
export interface ContextualMotivationConflict
    extends EvaluatedMotivationConflict {
    /** Суммарное влияние обстоятельств в процентах: -100..100. */
    contextImpact: number;

    /** Интенсивность после учёта обстоятельств: 0..100. */
    contextualIntensity: number;

    /** Факторы, повлиявшие на этот конфликт. */
    contextFactors: MotivationConflictContextFactor[];
}

/**
 * Применяет временные обстоятельства к уже рассчитанным конфликтам.
 *
 * Влияние факторов одной пары складывается и ограничивается диапазоном
 * -100..100. Итоговая интенсивность умножается на (1 + влияние / 100)
 * и ограничивается диапазоном 0..100.
 *
 * Факторы, относящиеся к конфликтам, отсутствующим в переданном списке,
 * отклоняются: это помогает обнаруживать ошибочные ID правил.
 */
export function applyMotivationConflictContext(
    conflicts: readonly EvaluatedMotivationConflict[],
    contextFactors: readonly MotivationConflictContextFactor[],
): ContextualMotivationConflict[] {
    if (!Array.isArray(conflicts)) {
        throw new Error("Список рассчитанных конфликтов должен быть массивом.");
    }

    const knownRuleIds = new Set<string>();

    for (const conflict of conflicts) {
        if (
            !conflict ||
            typeof conflict.ruleId !== "string" ||
            !conflict.ruleId.trim() ||
            typeof conflict.intensity !== "number" ||
            !Number.isFinite(conflict.intensity) ||
            conflict.intensity < 0 ||
            conflict.intensity > 100
        ) {
            throw new Error("Передан некорректный рассчитанный конфликт.");
        }

        if (knownRuleIds.has(conflict.ruleId)) {
            throw new Error(`Конфликт с ID правила "${conflict.ruleId}" повторяется.`);
        }

        knownRuleIds.add(conflict.ruleId);
    }

    const validatedFactors = createMotivationConflictContextFactorSet(
        contextFactors,
    );

    for (const factor of validatedFactors) {
        if (!knownRuleIds.has(factor.conflictRuleId)) {
            throw new Error(
                `Контекстный фактор "${factor.id}" ссылается на неизвестный или неактивный конфликт "${factor.conflictRuleId}".`,
            );
        }
    }

    const result = conflicts.map((conflict) => {
        const factors = validatedFactors.filter(
            (factor) => factor.conflictRuleId === conflict.ruleId,
        );
        const rawImpact = factors.reduce(
            (total, factor) => total + factor.impact,
            0,
        );
        const contextImpact = Math.max(-100, Math.min(100, rawImpact));
        const contextualIntensity = Math.max(
            0,
            Math.min(
                100,
                conflict.intensity * (1 + contextImpact / 100),
            ),
        );

        return {
            ...conflict,
            contextImpact,
            contextualIntensity,
            contextFactors: factors.map((factor) => ({ ...factor })),
        };
    });

    return result
        .map((conflict, index) => ({ conflict, index }))
        .sort(
            (a, b) =>
                b.conflict.contextualIntensity -
                    a.conflict.contextualIntensity ||
                a.index - b.index,
        )
        .map(({ conflict }) => conflict);
}
