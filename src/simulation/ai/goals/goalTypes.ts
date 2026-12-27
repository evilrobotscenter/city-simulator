/**
 * Временной горизонт жизненной цели NPC.
 */
export type GoalHorizon =
    | "short_term"
    | "medium_term"
    | "long_term";

/**
 * Состояние жизненного цикла цели.
 */
export type GoalStatus =
    | "active"
    | "paused"
    | "completed"
    | "abandoned";

/**
 * Обязательность подцели для выполнения родительской цели.
 */
export type GoalRequirement = "required" | "optional";

/**
 * Состояние одной цели персонажа.
 *
 * Время измеряется в игровых минутах от начала симуляции.
 */
export interface GoalState {
    id: string;
    description: string;
    /** ID родительской цели; отсутствие означает корневую цель. */
    parentGoalId?: string;
    /** По умолчанию required; задаётся только для вложенной цели. */
    parentGoalRequirement?: GoalRequirement;
    horizon: GoalHorizon;
    priority: number;
    progress: number;
    status: GoalStatus;
    createdAtMinute: number;
    updatedAtMinute: number;
    deadlineMinute?: number;
}

/**
 * Данные, необходимые для создания новой цели.
 *
 * Новая цель всегда создаётся активной с нулевым прогрессом.
 */
export interface CreateGoalInput {
    id: string;
    description: string;
    /** Необязательная родительская цель того же персонажа. */
    parentGoalId?: string;
    /** Обязательность для родительской цели; по умолчанию required. */
    parentGoalRequirement?: GoalRequirement;
    horizon: GoalHorizon;
    priority: number;
    createdAtMinute: number;
    deadlineMinute?: number;
}


/**
 * Узел дерева целей персонажа.
 *
 * Содержит копию цели и вложенные подцели в порядке их регистрации.
 */
export interface GoalTreeNode {
    readonly goal: Readonly<GoalState>;
    readonly subgoals: ReadonlyArray<GoalTreeNode>;
}
