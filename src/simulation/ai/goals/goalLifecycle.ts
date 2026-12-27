import type {
    CreateGoalInput,
    GoalHorizon,
    GoalState,
    GoalStatus,
    GoalRequirement,
} from "./goalTypes";

const GOAL_HORIZONS: readonly GoalHorizon[] = [
    "short_term",
    "medium_term",
    "long_term",
];

const GOAL_REQUIREMENTS: readonly GoalRequirement[] = [
    "required",
    "optional",
];

const GOAL_STATUSES: readonly GoalStatus[] = [
    "active",
    "paused",
    "completed",
    "abandoned",
];

function validateMinute(value: number, label: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(
            `${label} должно быть неотрицательным целым числом.`,
        );
    }
}

function validateGoal(goal: GoalState): void {
    if (typeof goal.id !== "string" || !goal.id.trim()) {
        throw new Error("У цели должен быть ID.");
    }

    if (
        typeof goal.description !== "string" ||
        !goal.description.trim()
    ) {
        throw new Error("У цели должно быть описание.");
    }

    if (
        goal.parentGoalId !== undefined &&
        (typeof goal.parentGoalId !== "string" || !goal.parentGoalId.trim())
    ) {
        throw new Error("ID родительской цели должен быть непустой строкой.");
    }

    if (
        goal.parentGoalRequirement !== undefined &&
        !GOAL_REQUIREMENTS.includes(goal.parentGoalRequirement)
    ) {
        throw new Error("Указан неизвестный тип зависимости подцели.");
    }

    if (
        goal.parentGoalId === undefined &&
        goal.parentGoalRequirement !== undefined
    ) {
        throw new Error("Тип зависимости можно указать только для подцели.");
    }

    if (!GOAL_HORIZONS.includes(goal.horizon)) {
        throw new Error("Указан неизвестный временной горизонт цели.");
    }

    if (
        !Number.isFinite(goal.priority) ||
        goal.priority < 0 ||
        goal.priority > 100
    ) {
        throw new Error("Приоритет цели должен быть в диапазоне от 0 до 100.");
    }

    if (
        !Number.isFinite(goal.progress) ||
        goal.progress < 0 ||
        goal.progress > 100
    ) {
        throw new Error("Прогресс цели должен быть в диапазоне от 0 до 100.");
    }

    if (!GOAL_STATUSES.includes(goal.status)) {
        throw new Error("Указано неизвестное состояние цели.");
    }

    validateMinute(goal.createdAtMinute, "Время создания цели");
    validateMinute(goal.updatedAtMinute, "Время обновления цели");

    if (goal.updatedAtMinute < goal.createdAtMinute) {
        throw new Error("Время обновления не может быть раньше создания цели.");
    }

    if (goal.deadlineMinute !== undefined) {
        validateMinute(goal.deadlineMinute, "Срок выполнения цели");
    }

    if (goal.status === "completed" && goal.progress !== 100) {
        throw new Error("Завершённая цель должна иметь прогресс 100.");
    }
}

function validateUpdateTime(goal: GoalState, currentMinute: number): void {
    validateMinute(currentMinute, "Текущее игровое время");

    if (currentMinute < goal.updatedAtMinute) {
        throw new Error(
            "Нельзя обновить цель временем раньше её последнего изменения.",
        );
    }
}

/**
 * Создаёт новую активную цель с нулевым прогрессом.
 */
export function createGoal(input: CreateGoalInput): GoalState {
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У цели должен быть ID.");
    }

    if (
        typeof input.description !== "string" ||
        !input.description.trim()
    ) {
        throw new Error("У цели должно быть описание.");
    }

    if (
        input.parentGoalId !== undefined &&
        (typeof input.parentGoalId !== "string" || !input.parentGoalId.trim())
    ) {
        throw new Error("ID родительской цели должен быть непустой строкой.");
    }

    if (
        input.parentGoalRequirement !== undefined &&
        !GOAL_REQUIREMENTS.includes(input.parentGoalRequirement)
    ) {
        throw new Error("Указан неизвестный тип зависимости подцели.");
    }

    if (
        input.parentGoalId === undefined &&
        input.parentGoalRequirement !== undefined
    ) {
        throw new Error("Тип зависимости можно указать только для подцели.");
    }

    if (!GOAL_HORIZONS.includes(input.horizon)) {
        throw new Error("Указан неизвестный временной горизонт цели.");
    }

    if (
        !Number.isFinite(input.priority) ||
        input.priority < 0 ||
        input.priority > 100
    ) {
        throw new Error("Приоритет цели должен быть в диапазоне от 0 до 100.");
    }

    validateMinute(input.createdAtMinute, "Время создания цели");

    if (input.deadlineMinute !== undefined) {
        validateMinute(input.deadlineMinute, "Срок выполнения цели");

        if (input.deadlineMinute < input.createdAtMinute) {
            throw new Error("Срок выполнения не может быть раньше создания цели.");
        }
    }

    return {
        id: input.id,
        description: input.description,
        ...(input.parentGoalId !== undefined
            ? {
                parentGoalId: input.parentGoalId,
                parentGoalRequirement: input.parentGoalRequirement ?? "required",
            }
            : {}),
        horizon: input.horizon,
        priority: input.priority,
        progress: 0,
        status: "active",
        createdAtMinute: input.createdAtMinute,
        updatedAtMinute: input.createdAtMinute,
        ...(input.deadlineMinute !== undefined
            ? { deadlineMinute: input.deadlineMinute }
            : {}),
    };
}

/**
 * Обновляет прогресс активной цели.
 *
 * При достижении 100 процентов цель автоматически завершается.
 * Прогресс может уменьшаться, если обстоятельства мешают достижению цели.
 */
export function updateGoalProgress(
    goal: GoalState,
    progress: number,
    currentMinute: number,
): GoalState {
    validateGoal(goal);
    validateUpdateTime(goal, currentMinute);

    if (goal.status !== "active") {
        throw new Error("Прогресс можно менять только у активной цели.");
    }

    if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
        throw new Error("Прогресс цели должен быть в диапазоне от 0 до 100.");
    }

    return {
        ...goal,
        progress,
        status: progress === 100 ? "completed" : "active",
        updatedAtMinute: currentMinute,
    };
}

/**
 * Меняет состояние цели.
 *
 * Завершённые и отменённые цели являются конечными состояниями.
 */
export function changeGoalStatus(
    goal: GoalState,
    status: GoalStatus,
    currentMinute: number,
): GoalState {
    validateGoal(goal);
    validateUpdateTime(goal, currentMinute);

    if (!GOAL_STATUSES.includes(status)) {
        throw new Error("Указано неизвестное состояние цели.");
    }

    if (goal.status === status) {
        return goal;
    }

    if (goal.status === "completed" || goal.status === "abandoned") {
        throw new Error("Завершённую или отменённую цель нельзя изменить.");
    }

    if (
        goal.status === "active" &&
        status !== "paused" &&
        status !== "completed" &&
        status !== "abandoned"
    ) {
        throw new Error("Недопустимый переход состояния активной цели.");
    }

    if (
        goal.status === "paused" &&
        status !== "active" &&
        status !== "completed" &&
        status !== "abandoned"
    ) {
        throw new Error("Недопустимый переход состояния приостановленной цели.");
    }

    return {
        ...goal,
        status,
        progress: status === "completed" ? 100 : goal.progress,
        updatedAtMinute: currentMinute,
    };
}
