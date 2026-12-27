import {
    changeGoalStatus,
    createGoal,
    updateGoalProgress,
} from "./goalLifecycle";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ЖИЗНЕННОГО ЦИКЛА ЦЕЛЕЙ NPC ===");

const goal = createGoal({
    id: "find-job",
    description: "Найти новую работу",
    horizon: "medium_term",
    priority: 80,
    createdAtMinute: 100,
    deadlineMinute: 500,
});

assert(
    goal.id === "find-job" &&
    goal.status === "active" &&
    goal.progress === 0 &&
    goal.createdAtMinute === 100 &&
    goal.updatedAtMinute === 100,
    "Новая цель должна создаваться активной с нулевым прогрессом.",
);
console.log("Создание цели: OK");

const requiredSubgoal = createGoal({
    id: "prepare-resume",
    description: "Подготовить резюме",
    parentGoalId: "find-job",
    horizon: "short_term",
    priority: 70,
    createdAtMinute: 110,
});

const optionalSubgoal = createGoal({
    id: "buy-clothes",
    description: "Купить одежду для собеседования",
    parentGoalId: "find-job",
    parentGoalRequirement: "optional",
    horizon: "short_term",
    priority: 30,
    createdAtMinute: 110,
});

assert(
    requiredSubgoal.parentGoalRequirement === "required" &&
    optionalSubgoal.parentGoalRequirement === "optional",
    "Подцель должна быть обязательной по умолчанию и поддерживать optional.",
);
console.log("Тип зависимости подцели и значение по умолчанию: OK");

assertThrows(
    () => createGoal({
        id: "invalid-root-requirement",
        description: "Корневая цель с типом зависимости",
        parentGoalRequirement: "optional",
        horizon: "short_term",
        priority: 10,
        createdAtMinute: 110,
    }),
    "Нельзя задавать тип зависимости цели без родителя.",
);

assertThrows(
    () => createGoal({
        id: "invalid-requirement",
        description: "Подцель с неизвестной зависимостью",
        parentGoalId: "find-job",
        parentGoalRequirement: "sometimes" as "required",
        horizon: "short_term",
        priority: 10,
        createdAtMinute: 110,
    }),
    "Неизвестный тип зависимости должен отклоняться.",
);
console.log("Проверка некорректного типа зависимости: OK");

const progressedGoal = updateGoalProgress(goal, 35, 120);

assert(
    progressedGoal.progress === 35 &&
    progressedGoal.status === "active" &&
    progressedGoal.updatedAtMinute === 120 &&
    goal.progress === 0,
    "Обновление прогресса должно создавать новое состояние цели.",
);
console.log("Обновление прогресса: OK");

const completedGoal = updateGoalProgress(progressedGoal, 100, 140);

assert(
    completedGoal.progress === 100 &&
    completedGoal.status === "completed",
    "При достижении 100 процентов цель должна завершаться автоматически.",
);
console.log("Автоматическое завершение цели: OK");

const pausedGoal = changeGoalStatus(goal, "paused", 130);
const resumedGoal = changeGoalStatus(pausedGoal, "active", 150);

assert(
    pausedGoal.status === "paused" &&
    resumedGoal.status === "active" &&
    resumedGoal.updatedAtMinute === 150,
    "Цель должна приостанавливаться и возобновляться.",
);
console.log("Приостановка и возобновление: OK");

const abandonedGoal = changeGoalStatus(goal, "abandoned", 160);

assert(
    abandonedGoal.status === "abandoned",
    "Активную цель можно отменить.",
);
console.log("Отмена цели: OK");

const manuallyCompletedGoal = changeGoalStatus(goal, "completed", 170);

assert(
    manuallyCompletedGoal.status === "completed" &&
    manuallyCompletedGoal.progress === 100,
    "Цель можно завершить напрямую, установив прогресс 100.",
);
console.log("Ручное завершение цели: OK");

assertThrows(
    () => updateGoalProgress(pausedGoal, 50, 180),
    "Нельзя обновлять прогресс приостановленной цели.",
);

assertThrows(
    () => updateGoalProgress(completedGoal, 90, 190),
    "Нельзя изменять прогресс завершённой цели.",
);

assertThrows(
    () => changeGoalStatus(abandonedGoal, "active", 200),
    "Нельзя возобновлять отменённую цель.",
);

assertThrows(
    () => updateGoalProgress(goal, 120, 180),
    "Прогресс выше 100 должен отклоняться.",
);

assertThrows(
    () => updateGoalProgress(goal, 50, 90),
    "Время обновления не может идти назад.",
);

assertThrows(
    () => createGoal({
        id: "invalid",
        description: "Некорректная цель",
        horizon: "short_term",
        priority: 101,
        createdAtMinute: 0,
    }),
    "Приоритет выше 100 должен отклоняться.",
);

assertThrows(
    () => createGoal({
        id: "invalid-deadline",
        description: "Некорректный срок",
        horizon: "short_term",
        priority: 50,
        createdAtMinute: 100,
        deadlineMinute: 50,
    }),
    "Срок не может быть раньше времени создания.",
);
console.log("Проверка ограничений и некорректных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
