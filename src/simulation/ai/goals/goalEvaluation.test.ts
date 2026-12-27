import { evaluateCharacterGoals, evaluateGoal } from "./goalEvaluation";
import {
    addCharacterGoal,
    getCharacterGoals,
    pauseCharacterGoal,
    resetGoalStore,
} from "./goalStore";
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
    evaluated.score === 75 &&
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

// Интеграционные тесты ранжирования целей персонажа.
resetGoalStore();

const firstGoal = createGoal({
    id: "learn-language",
    description: "Выучить язык",
    horizon: "long_term",
    priority: 70,
    createdAtMinute: 0,
});
const secondGoal = createGoal({
    id: "find-home",
    description: "Найти жильё",
    horizon: "short_term",
    priority: 60,
    createdAtMinute: 0,
});
const thirdGoal = createGoal({
    id: "make-friends",
    description: "Завести друзей",
    horizon: "medium_term",
    priority: 60,
    createdAtMinute: 0,
});

addCharacterGoal("npc-1", firstGoal);
addCharacterGoal("npc-1", secondGoal);
addCharacterGoal("npc-1", thirdGoal);

const rankedGoals = evaluateCharacterGoals("npc-1");

assert(
    rankedGoals.length === 3 &&
    rankedGoals[0]?.goalId === "learn-language",
    "Активные цели должны возвращаться по убыванию оценки.",
);
assert(
    rankedGoals[1]?.goalId === "find-home" &&
    rankedGoals[2]?.goalId === "make-friends",
    "При равных оценке и приоритете должен сохраняться порядок регистрации.",
);
console.log("Ранжирование активных целей: OK");

const contextualRanking = evaluateCharacterGoals(
    "npc-1",
    new Map([
        ["make-friends", [
            { id: "social_opportunity", value: 100, weight: 100 },
        ]],
    ]),
);

assert(
    contextualRanking[0]?.goalId === "make-friends",
    "Ситуационные факторы должны менять порядок целей.",
);
console.log("Ранжирование с ситуационными факторами: OK");

pauseCharacterGoal("npc-1", "find-home", 10);
const afterPause = evaluateCharacterGoals("npc-1");

assert(
    afterPause.length === 2 &&
    !afterPause.some((item) => item.goalId === "find-home"),
    "Приостановленные цели не должны попадать в ранжированный список.",
);
console.log("Исключение приостановленных целей: OK");

const emptyRanking = evaluateCharacterGoals("unknown-npc");
assert(
    emptyRanking.length === 0,
    "Для персонажа без зарегистрированных целей должен возвращаться пустой список.",
);
console.log("Пустой список целей: OK");

const storedGoals = getCharacterGoals("npc-1");
assert(
    storedGoals.length === 3 &&
    storedGoals.find((item) => item.id === "find-home")?.status === "paused",
    "Оценка и ранжирование не должны изменять состояния целей.",
);
console.log("Ранжирование не изменяет хранилище: OK");

resetGoalStore();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
