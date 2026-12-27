import type { GoalTreeNode } from "./goalTypes";
import { getCharacterGoalTree } from "./goalStore";

/**
 * Проверяет, выполнены ли обязательные подцели цели.
 *
 * Проверка рекурсивная. Необязательные подцели и их ветви
 * не блокируют непосредственное выполнение родительской цели.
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
 * Ищет цель в дереве персонажа.
 */
function findGoal(
    nodes: ReadonlyArray<GoalTreeNode>,
    goalId: string,
): GoalTreeNode | undefined {
    for (const node of nodes) {
        if (node.goal.id === goalId) {
            return node;
        }

        const nested = findGoal(node.subgoals, goalId);

        if (nested) {
            return nested;
        }
    }

    return undefined;
}

/**
 * Проверяет, может ли NPC непосредственно выполнять указанную цель.
 *
 * Цель должна быть активной. Если у неё есть незавершённые
 * обязательные подцели, выполнение родительской цели блокируется.
 * Необязательные подцели не блокируют родителя.
 *
 * Проверка ничего не меняет в целях и хранилище.
 */
export function canExecuteGoal(
    characterId: string,
    goalId: string,
): boolean {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }

    if (typeof goalId !== "string" || !goalId.trim()) {
        throw new Error("У цели должен быть корректный ID.");
    }

    const goalNode = findGoal(getCharacterGoalTree(characterId), goalId);

    return (
        goalNode !== undefined &&
        goalNode.goal.status === "active" &&
        areRequiredSubgoalsComplete(goalNode)
    );
}
