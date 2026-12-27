import { canExecuteGoal } from "./goalEligibility";
import {
    addCharacterGoal,
    getCharacterGoals,
    resetGoalStore,
    updateCharacterGoal,
} from "./goalStore";
import { createGoal, changeGoalStatus } from "./goalLifecycle";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ ДОСТУПНОСТИ ЦЕЛЕЙ ДЛЯ ВЫПОЛНЕНИЯ ===");

resetGoalStore();

const root = createGoal({
    id: "find-job",
    description: "Найти работу",
    horizon: "medium_term",
    priority: 80,
    createdAtMinute: 0,
});
const required = createGoal({
    id: "prepare-resume",
    description: "Подготовить резюме",
    parentGoalId: "find-job",
    horizon: "short_term",
    priority: 70,
    createdAtMinute: 1,
});
const optional = createGoal({
    id: "buy-clothes",
    description: "Купить одежду",
    parentGoalId: "find-job",
    parentGoalRequirement: "optional",
    horizon: "short_term",
    priority: 20,
    createdAtMinute: 1,
});
const nestedRequired = createGoal({
    id: "write-experience",
    description: "Описать опыт",
    parentGoalId: "prepare-resume",
    horizon: "short_term",
    priority: 60,
    createdAtMinute: 2,
});

addCharacterGoal("npc-1", root);
addCharacterGoal("npc-1", required);
addCharacterGoal("npc-1", optional);
addCharacterGoal("npc-1", nestedRequired);

assert(
    !canExecuteGoal("npc-1", "find-job"),
    "Родительская цель должна быть недоступна, пока обязательная подцель не завершена.",
);
console.log("Обязательная подцель блокирует выполнение родителя: OK");

assert(
    !canExecuteGoal("npc-1", "prepare-resume"),
    "Цель с собственной незавершённой обязательной подцелью тоже должна быть заблокирована.",
);
console.log("Рекурсивная блокировка родительских целей: OK");

assert(
    canExecuteGoal("npc-1", "write-experience") &&
    canExecuteGoal("npc-1", "buy-clothes"),
    "Активные цели без незавершённых обязательных подцелей должны быть доступны.",
);
console.log("Доступность конечных и необязательных целей: OK");

const completedNested = changeGoalStatus(nestedRequired, "completed", 3);
updateCharacterGoal("npc-1", "write-experience", completedNested);

assert(
    canExecuteGoal("npc-1", "prepare-resume"),
    "После завершения вложенной обязательной подцели её родительская цель должна стать доступной.",
);
console.log("Разблокировка после завершения подцели: OK");

const completedRequired = changeGoalStatus(required, "completed", 4);
updateCharacterGoal("npc-1", "prepare-resume", completedRequired);

assert(
    canExecuteGoal("npc-1", "find-job"),
    "После завершения обязательной подцели родительская цель должна стать доступной.",
);
console.log("Разблокировка корневой цели: OK");

const pausedOptional = changeGoalStatus(optional, "paused", 5);
updateCharacterGoal("npc-1", "buy-clothes", pausedOptional);

assert(
    !canExecuteGoal("npc-1", "buy-clothes"),
    "Приостановленная цель не должна быть доступна для выполнения.",
);
console.log("Исключение приостановленных целей: OK");

const abandoned = createGoal({
    id: "abandoned-goal",
    description: "Отказаться от этой цели",
    horizon: "short_term",
    priority: 10,
    createdAtMinute: 0,
});
addCharacterGoal("npc-1", abandoned);
const abandonedState = changeGoalStatus(abandoned, "abandoned", 6);
updateCharacterGoal("npc-1", "abandoned-goal", abandonedState);

assert(
    !canExecuteGoal("npc-1", "abandoned-goal"),
    "Отменённая цель не должна быть доступна для выполнения.",
);
console.log("Исключение отменённых целей: OK");

assert(
    !canExecuteGoal("npc-1", "missing-goal") &&
    !canExecuteGoal("npc-2", "find-job"),
    "Отсутствующие цели и цели другого персонажа должны быть недоступны.",
);
console.log("Проверка существования и принадлежности цели: OK");

const beforeCheck = getCharacterGoals("npc-1");
canExecuteGoal("npc-1", "find-job");
const afterCheck = getCharacterGoals("npc-1");

assert(
    beforeCheck.length === afterCheck.length &&
    beforeCheck.every((goal, index) =>
        goal.id === afterCheck[index]?.id &&
        goal.status === afterCheck[index]?.status
    ),
    "Проверка доступности не должна изменять хранилище.",
);
console.log("Проверка не изменяет состояние целей: OK");

resetGoalStore();
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
