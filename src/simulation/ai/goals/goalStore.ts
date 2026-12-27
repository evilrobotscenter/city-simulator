import type { GoalState, GoalTreeNode } from "./goalTypes";
import { changeGoalStatus } from "./goalLifecycle";

/**
 * Хранилище целей персонажей.
 *
 * Цели разных персонажей изолированы друг от друга.
 * Завершённые и отменённые цели сохраняются в истории.
 */
const goalsByCharacter = new Map<string, Map<string, GoalState>>();

/**
 * Создаёт пустое хранилище для нового персонажа.
 * Повторная регистрация предотвращает случайное затирание целей.
 */
export function registerCharacterGoals(characterId: string): void {
    validateCharacterId(characterId);

    if (goalsByCharacter.has(characterId)) {
        throw new Error(
            `Хранилище целей персонажа "${characterId}" уже зарегистрировано.`,
        );
    }

    goalsByCharacter.set(characterId, new Map<string, GoalState>());
}

function validateCharacterId(characterId: string): void {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }
}

function validateGoalId(goalId: string): void {
    if (typeof goalId !== "string" || !goalId.trim()) {
        throw new Error("У цели должен быть корректный ID.");
    }
}


function validateGoalRequirement(goal: GoalState): void {
    if (
        goal.parentGoalRequirement !== undefined &&
        goal.parentGoalRequirement !== "required" &&
        goal.parentGoalRequirement !== "optional"
    ) {
        throw new Error("Указан неизвестный тип зависимости подцели.");
    }

    if (
        goal.parentGoalId === undefined &&
        goal.parentGoalRequirement !== undefined
    ) {
        throw new Error("Тип зависимости можно указать только для подцели.");
    }
}

/**
 * Проверяет обязательные подцели непосредственно по данным хранилища.
 * Не импортирует goalCompletion, чтобы не создавать циклическую зависимость.
 */
function areRequiredSubgoalsComplete(
    characterGoals: Map<string, GoalState>,
    parentGoalId: string,
): boolean {
    const subgoals = [...characterGoals.values()].filter(
        (goal) => goal.parentGoalId === parentGoalId,
    );

    return subgoals.every((subgoal) => {
        const requirement = subgoal.parentGoalRequirement ?? "required";

        if (requirement === "optional") {
            return true;
        }

        return (
            subgoal.status === "completed" &&
            areRequiredSubgoalsComplete(characterGoals, subgoal.id)
        );
    });
}

function validateParentGoal(
    characterGoals: Map<string, GoalState>,
    goalId: string,
    parentGoalId: string | undefined,
): void {
    if (parentGoalId === undefined) {
        return;
    }

    if (parentGoalId === goalId) {
        throw new Error("Цель не может быть родителем самой себя.");
    }

    if (!characterGoals.has(parentGoalId)) {
        throw new Error(
            `Родительская цель "${parentGoalId}" не найдена у этого персонажа.`,
        );
    }

    // Поднимаемся по цепочке родителей, чтобы не допустить цикл.
    let currentParentId: string | undefined = parentGoalId;

    while (currentParentId !== undefined) {
        if (currentParentId === goalId) {
            throw new Error("Связь целей не должна создавать цикл.");
        }

        currentParentId = characterGoals.get(currentParentId)?.parentGoalId;
    }
}

/**
 * Регистрирует цель у персонажа.
 * Повторное использование ID у одного персонажа запрещено,
 * даже если предыдущая цель уже завершена или отменена.
 */
export function addCharacterGoal(
    characterId: string,
    goal: GoalState,
): void {
    validateCharacterId(characterId);
    validateGoalId(goal.id);
    validateGoalRequirement(goal);

    let characterGoals = goalsByCharacter.get(characterId);

    if (characterGoals?.has(goal.id)) {
        throw new Error(
            `Цель с ID "${goal.id}" уже существует у персонажа "${characterId}".`,
        );
    }

    if (goal.parentGoalId !== undefined && !characterGoals) {
        throw new Error(
            "Сначала необходимо зарегистрировать родительскую цель.",
        );
    }

    if (characterGoals) {
        validateParentGoal(characterGoals, goal.id, goal.parentGoalId);
    }

    if (!characterGoals) {
        characterGoals = new Map<string, GoalState>();
        goalsByCharacter.set(characterId, characterGoals);
    }

    characterGoals.set(goal.id, { ...goal });
}

/** Возвращает цель персонажа по ID. */
export function getCharacterGoal(
    characterId: string,
    goalId: string,
): Readonly<GoalState> | undefined {
    validateCharacterId(characterId);
    validateGoalId(goalId);

    const goal = goalsByCharacter.get(characterId)?.get(goalId);

    return goal ? { ...goal } : undefined;
}

/** Возвращает непосредственные подцели указанной цели. */
export function getCharacterSubgoals(
    characterId: string,
    parentGoalId: string,
): ReadonlyArray<Readonly<GoalState>> {
    validateCharacterId(characterId);
    validateGoalId(parentGoalId);

    const characterGoals = goalsByCharacter.get(characterId);

    if (!characterGoals?.has(parentGoalId)) {
        return [];
    }

    return [...characterGoals.values()]
        .filter((goal) => goal.parentGoalId === parentGoalId)
        .map((goal) => ({ ...goal }));
}



/** Возвращает корневые цели персонажа в порядке регистрации. */
export function getCharacterRootGoals(
    characterId: string,
): ReadonlyArray<Readonly<GoalState>> {
    validateCharacterId(characterId);

    const characterGoals = goalsByCharacter.get(characterId);

    if (!characterGoals) {
        return [];
    }

    return [...characterGoals.values()]
        .filter((goal) => goal.parentGoalId === undefined)
        .map((goal) => ({ ...goal }));
}

/**
 * Строит полное дерево целей персонажа.
 *
 * Каждая цель включается ровно один раз; порядок корневых целей
 * и подцелей соответствует порядку их регистрации.
 */
export function getCharacterGoalTree(
    characterId: string,
): ReadonlyArray<GoalTreeNode> {
    validateCharacterId(characterId);

    const characterGoals = goalsByCharacter.get(characterId);

    if (!characterGoals) {
        return [];
    }

    const childrenByParent = new Map<string, GoalState[]>();

    for (const goal of characterGoals.values()) {
        if (goal.parentGoalId === undefined) {
            continue;
        }

        const children = childrenByParent.get(goal.parentGoalId) ?? [];
        children.push(goal);
        childrenByParent.set(goal.parentGoalId, children);
    }

    function buildNode(goal: GoalState): GoalTreeNode {
        const children = childrenByParent.get(goal.id) ?? [];

        return {
            goal: { ...goal },
            subgoals: children.map(buildNode),
        };
    }

    return [...characterGoals.values()]
        .filter((goal) => goal.parentGoalId === undefined)
        .map(buildNode);
}


/** Возвращает все цели персонажа, включая историю. */
export function getCharacterGoals(
    characterId: string,
): ReadonlyArray<Readonly<GoalState>> {
    validateCharacterId(characterId);

    const characterGoals = goalsByCharacter.get(characterId);

    if (!characterGoals) {
        return [];
    }

    return [...characterGoals.values()].map((goal) => ({ ...goal }));
}

/**
 * Возвращает все активные цели персонажа, включая подцели,
 * по убыванию приоритета. При равном приоритете сохраняется
 * порядок регистрации целей.
 *
 * Приостановленные и исторические цели не включаются.
 */
export function getActiveCharacterGoals(
    characterId: string,
): ReadonlyArray<Readonly<GoalState>> {
    validateCharacterId(characterId);

    const characterGoals = goalsByCharacter.get(characterId);

    if (!characterGoals) {
        return [];
    }

    return [...characterGoals.values()]
        .filter((goal) => goal.status === "active")
        .sort((a, b) => b.priority - a.priority)
        .map((goal) => ({ ...goal }));
}

/**
 * Заменяет состояние существующей цели.
 * ID цели менять нельзя. История не удаляется при смене статуса.
 */
export function updateCharacterGoal(
    characterId: string,
    goalId: string,
    updatedGoal: GoalState,
): void {
    validateCharacterId(characterId);
    validateGoalId(goalId);
    validateGoalId(updatedGoal.id);
    validateGoalRequirement(updatedGoal);

    const characterGoals = goalsByCharacter.get(characterId);
    const existingGoal = characterGoals?.get(goalId);

    if (!existingGoal) {
        throw new Error(
            `Цель с ID "${goalId}" не найдена у персонажа "${characterId}".`,
        );
    }

    if (updatedGoal.id !== goalId) {
        throw new Error(
            "ID обновляемой цели не совпадает с ID записи.",
        );
    }

    validateParentGoal(
        characterGoals!,
        goalId,
        updatedGoal.parentGoalId,
    );

    if (
        existingGoal.status !== "completed" &&
        updatedGoal.status === "completed" &&
        !areRequiredSubgoalsComplete(characterGoals!, goalId)
    ) {
        throw new Error(
            `Нельзя завершить цель "${goalId}": не все обязательные подцели выполнены.`,
        );
    }

    characterGoals!.set(goalId, { ...updatedGoal });
}

/**
 * Приостанавливает активную цель персонажа.
 * Приостановка не затрагивает другие цели этого персонажа.
 */
export function pauseCharacterGoal(
    characterId: string,
    goalId: string,
    currentMinute: number,
): void {
    const goal = getCharacterGoal(characterId, goalId);

    if (!goal) {
        throw new Error(
            `Цель с ID "${goalId}" не найдена у персонажа "${characterId}".`,
        );
    }

    const pausedGoal = changeGoalStatus(goal as GoalState, "paused", currentMinute);
    updateCharacterGoal(characterId, goalId, pausedGoal);
}

/**
 * Возобновляет ранее приостановленную цель персонажа.
 * Остальные цели сохраняют свои состояния.
 */
export function resumeCharacterGoal(
    characterId: string,
    goalId: string,
    currentMinute: number,
): void {
    const goal = getCharacterGoal(characterId, goalId);

    if (!goal) {
        throw new Error(
            `Цель с ID "${goalId}" не найдена у персонажа "${characterId}".`,
        );
    }

    const activeGoal = changeGoalStatus(goal as GoalState, "active", currentMinute);
    updateCharacterGoal(characterId, goalId, activeGoal);
}

/**
 * Удаляет все цели персонажа.
 * Предназначено для будущей интеграции с удалением NPC и сбросом мира.
 */
export function removeCharacterGoals(characterId: string): void {
    validateCharacterId(characterId);
    goalsByCharacter.delete(characterId);
}

/** Полностью очищает хранилище. Используется тестами и сбросом симуляции. */
export function resetGoalStore(): void {
    goalsByCharacter.clear();
}
