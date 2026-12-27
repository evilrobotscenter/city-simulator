import { calculateUtilityBreakdown } from "../utilityCalculations";
import type {
    UtilityFactor,
} from "../utilityTypes";
import type {
    GoalState,
} from "./goalTypes";

import type {
    UtilityFactor,
    UtilityScoreBreakdown,
} from "../utilityTypes";
import type { GoalState } from "./goalTypes";

/**
 * Результат оценки одной активной цели.
 *
 * Сохраняет исходный приоритет отдельно от итоговой оценки,
 * чтобы ИИ мог анализировать оба значения.
 */
export interface EvaluatedGoal extends UtilityScoreBreakdown {
    goalId: string;
    priority: number;
}

/**
 * Оценивает одну цель с учётом её базового приоритета
 * и дополнительных факторов текущей ситуации.
 *
 * Дополнительные факторы передаются вызывающей системой:
 * срочность, дедлайн, потребности, обстоятельства и т. п.
 * Функция ничего не меняет в цели или хранилище.
 */
export function evaluateGoal(
    goal: Readonly<GoalState>,
    contextualFactors: readonly UtilityFactor[] = [],
    priorityWeight = 50,
): EvaluatedGoal {
    if (
        !Number.isFinite(goal.priority) ||
        goal.priority < 0 ||
        goal.priority > 100
    ) {
        throw new Error("Приоритет цели должен быть в диапазоне от 0 до 100.");
    }

    if (goal.status !== "active") {
        throw new Error("Оценивать можно только активные цели.");
    }

    if (
        !Number.isFinite(priorityWeight) ||
        priorityWeight < 0 ||
        priorityWeight > 100
    ) {
        throw new Error("Вес приоритета должен быть в диапазоне от 0 до 100.");
    }

    const breakdown = calculateUtilityBreakdown([
        {
            id: "intrinsic_goal_priority",
            value: goal.priority,
            weight: priorityWeight,
        },
        ...contextualFactors,
    ]);

    return {
        goalId: goal.id,
        priority: goal.priority,
        ...breakdown,
    };
}
