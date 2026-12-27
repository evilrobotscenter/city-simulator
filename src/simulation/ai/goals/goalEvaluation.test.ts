import { evaluateGoal } from "./goalEvaluation";
import { createGoal, changeGoalStatus } from "./goalLifecycle";
import type { UtilityFactor } from "../utilityTypes";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(callback: () => void, message: string): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ОЦЕНКИ ЦЕЛЕЙ NPC ===");

const goal = createGoal({
    id: "find-job",
    description: "Найти работу",
    horizon: "medium_term",
    priority: 80,
    createdAtMinute: 0,
});

const contextualFactors: UtilityFactor[] = [
    { id: "urgency", value: 90, weight: 30 },
    { id: "opportunity", value: 40, weight: 20 },
];

const evaluated = evaluateGoal(goal, contextualFactors);

assert(
    evaluated.goalId === "find-job" &&
    evaluated.priority === 80,
    "Результат должен сохранять ID и исходный приоритет цели.",
);
assert(
    evaluated.score === 73.33 &&
    evaluated.totalWeight === 100,
    "Итоговая оценка должна учитывать приоритет и ситуационные факторы.",
);
assert(
    evaluated.factors.length === 3 &&
    evaluated.factors[0]?.id === "intrinsic_goal_priority",
    "Расшифровка должна содержать базовый приоритет и ситуационные факторы.",
);
console.log("Взвешенная оценка цели: OK");

const priorityOnly = evaluateGoal(goal);

assert(
    priorityOnly.score === 80 &&
    priorityOnly.totalWeight === 50,
    "Без дополнительных факторов оценка должна совпадать с приоритетом.",
);
console.log("Оценка только по базовому приоритету: OK");

const zeroPriorityWeight = evaluateGoal(goal, [
    { id: "urgent_need", value: 100, weight: 100 },
], 0);

assert(
    zeroPriorityWeight.score === 100,
    "Нулевой вес приоритета должен позволять оценить цель только по ситуации.",
);
console.log("Настраиваемый вес базового приоритета: OK");

const pausedGoal = changeGoalStatus(goal, "paused", 1);
assertThrows(
    () => evaluateGoal(pausedGoal),
    "Приостановленную цель нельзя оценивать как активную.",
);

const completedGoal = changeGoalStatus(goal, "completed", 1);
assertThrows(
    () => evaluateGoal(completedGoal),
    "Завершённую цель нельзя оценивать как активную.",
);
console.log("Отказ от оценки неактивных целей: OK");

assertThrows(
    () => evaluateGoal(goal, [], 101),
    "Вес приоритета выше 100 должен отклоняться.",
);
assertThrows(
    () => evaluateGoal(goal, [
        { id: "invalid", value: 101, weight: 10 },
    ]),
    "Некорректные ситуационные факторы должны отклоняться.",
);
assertThrows(
    () => evaluateGoal(goal, [
        { id: "intrinsic_goal_priority", value: 10, weight: 10 },
    ]),
    "Ситуационный фактор не должен дублировать ID базового приоритета.",
);
console.log("Проверка некорректных данных: OK");

assert(
    goal.status === "active" && goal.progress === 0,
    "Оценка не должна менять исходное состояние цели.",
);
console.log("Оценка не изменяет состояние цели: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
