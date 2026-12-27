import type { GoalTreeNode } from "./goalTypes";
import { getCharacterGoalTree } from "./goalStore";

/**
 * Проверяет, выполнены ли обязательные подцели цели.
 *
 * Проверка рекурсивная: обязательная подцель должна быть завершена,
 * а её собственные обязательные подцели также должны быть выполнены.
 * Необязательные подцели и их ветви не блокируют родительскую цель.
 */
function areRequiredSubgoalsComplete(node: GoalTreeNode): boolean {
    return node.subgoals.every((subgoal) => {
        const requirement = subgoal.goal.parentGoalRequirement ?? "required";

        if (requirement === "optional") {
            return true;
        }

        return (
            subgoal.goal.status === "completed" &&
            areRequiredSubgoalsComplete(subgoal)
        );
    });
}

/**
 * Сообщает, можно ли завершить цель персонажа.
 *
 * Возвращает false, если персонаж или цель не найдены.
 * Функция ничего не изменяет в хранилище.
 */
export function canCompleteGoal(
    characterId: string,
    goalId: string,
): boolean {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }

    if (typeof goalId !== "string" || !goalId.trim()) {
        throw new Error("У цели должен быть корректный ID.");
    }

    function findGoal(
        nodes: ReadonlyArray<GoalTreeNode>,
    ): GoalTreeNode | undefined {
        for (const node of nodes) {
            if (node.goal.id === goalId) {
                return node;
            }

            const nested = findGoal(node.subgoals);

            if (nested) {
                return nested;
            }
        }

        return undefined;
    }

    const goalNode = findGoal(getCharacterGoalTree(characterId));

    return (
        goalNode !== undefined &&
        goalNode.goal.status !== "completed" &&
        goalNode.goal.status !== "abandoned" &&
        areRequiredSubgoalsComplete(goalNode)
    );
}
