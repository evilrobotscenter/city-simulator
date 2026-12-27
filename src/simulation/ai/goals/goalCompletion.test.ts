import { canCompleteGoal } from "./goalCompletion";
import {
    addCharacterGoal,
    getCharacterGoal,
    resetGoalStore,
    updateCharacterGoal,
} from "./goalStore";
import { createGoal, changeGoalStatus } from "./goalLifecycle";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ ПРОВЕРКИ ЗАВЕРШЕНИЯ ЦЕЛЕЙ NPC ===");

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
    canCompleteGoal("npc-1", "buy-clothes"),
    "Цель без обязательных подцелей должна быть доступна для завершения.",
);
console.log("Цель без обязательных подцелей: OK");

assert(
    !canCompleteGoal("npc-1", "find-job"),
    "Активная обязательная подцель должна блокировать родителя.",
);
console.log("Незавершённая обязательная подцель блокирует родителя: OK");

assert(
    !canCompleteGoal("npc-1", "prepare-resume"),
    "Незавершённая обязательная подцель второго уровня должна блокировать цель.",
);
console.log("Рекурсивная проверка вложенных обязательных подцелей: OK");

const cancelledRoot = createGoal({
    id: "move-city",
    description: "Переехать в другой город",
    horizon: "long_term",
    priority: 40,
    createdAtMinute: 0,
});
const cancelledStep = createGoal({
    id: "sell-furniture",
    description: "Продать мебель",
    parentGoalId: "move-city",
    horizon: "short_term",
    priority: 30,
    createdAtMinute: 1,
});
addCharacterGoal("npc-1", cancelledRoot);
addCharacterGoal("npc-1", cancelledStep);
const abandonedRequired = changeGoalStatus(cancelledStep, "abandoned", 3);
updateCharacterGoal("npc-1", "sell-furniture", abandonedRequired);

assert(
    !canCompleteGoal("npc-1", "move-city"),
    "Отменённая обязательная подцель не должна считаться выполненной.",
);
console.log("Отменённая обязательная подцель не считается выполненной: OK");

const completedNested = changeGoalStatus(nestedRequired, "completed", 4);
updateCharacterGoal("npc-1", "write-experience", completedNested);

assert(
    canCompleteGoal("npc-1", "prepare-resume"),
    "После завершения обязательной подцели вложенная цель должна быть доступна.",
);
console.log("Завершение обязательной подцели разблокирует родителя: OK");

const completedRequired = changeGoalStatus(required, "completed", 5);
updateCharacterGoal("npc-1", "prepare-resume", completedRequired);

assert(
    canCompleteGoal("npc-1", "find-job"),
    "Необязательная незавершённая подцель не должна блокировать корневую цель.",
);
console.log("Необязательная подцель не блокирует родителя: OK");

assert(
    getCharacterGoal("npc-1", "buy-clothes")?.status === "active",
    "Проверка готовности не должна менять состояние необязательной подцели.",
);
console.log("Проверка не изменяет состояние целей: OK");

assert(
    !canCompleteGoal("npc-2", "find-job"),
    "Цель другого персонажа не должна быть доступна через чужое хранилище.",
);
assert(
    !canCompleteGoal("npc-1", "missing-goal"),
    "Для отсутствующей цели должно возвращаться false.",
);
const abandonedRoot = changeGoalStatus(cancelledRoot, "abandoned", 6);
updateCharacterGoal("npc-1", "move-city", abandonedRoot);
assert(
    !canCompleteGoal("npc-1", "move-city"),
    "Отменённую цель нельзя снова завершить.",
);
console.log("Изоляция персонажей, отсутствующие и конечные цели: OK");

resetGoalStore();
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
