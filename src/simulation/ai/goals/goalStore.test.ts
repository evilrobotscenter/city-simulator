import {
    addCharacterGoal,
    getCharacterGoal,
    getCharacterGoals,
    getActiveCharacterGoals,
    getCharacterGoalTree,
    getCharacterRootGoals,
    getCharacterSubgoals,
    pauseCharacterGoal,
    resumeCharacterGoal,
    removeCharacterGoals,
    resetGoalStore,
    updateCharacterGoal,
} from "./goalStore";
import { changeGoalStatus, createGoal, updateGoalProgress } from "./goalLifecycle";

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

console.log("=== ТЕСТЫ ХРАНИЛИЩА ЦЕЛЕЙ NPC ===");

resetGoalStore();

const firstGoal = createGoal({
    id: "find-job",
    description: "Найти работу",
    horizon: "medium_term",
    priority: 80,
    createdAtMinute: 100,
});

const secondGoal = createGoal({
    id: "learn-cooking",
    description: "Научиться готовить",
    horizon: "long_term",
    priority: 50,
    createdAtMinute: 100,
});

addCharacterGoal("npc-1", firstGoal);
addCharacterGoal("npc-1", secondGoal);

const childGoal = createGoal({
    id: "prepare-resume",
    description: "Подготовить резюме",
    parentGoalId: "find-job",
    horizon: "short_term",
    priority: 90,
    createdAtMinute: 110,
});

const grandchildGoal = createGoal({
    id: "write-experience",
    description: "Описать опыт работы",
    parentGoalId: "prepare-resume",
    horizon: "short_term",
    priority: 70,
    createdAtMinute: 115,
});

addCharacterGoal("npc-1", childGoal);
addCharacterGoal("npc-1", grandchildGoal);

assert(
    childGoal.parentGoalRequirement === "required",
    "Созданная подцель должна быть обязательной по умолчанию.",
);
console.log("Обязательность подцели по умолчанию: OK");

assertThrows(
    () => addCharacterGoal("npc-1", {
        ...secondGoal,
        parentGoalRequirement: "optional",
    }),
    "Корневая цель не должна иметь тип зависимости подцели.",
);
console.log("Проверка зависимости у корневой цели: OK");

assert(
    getCharacterSubgoals("npc-1", "find-job").length === 1 &&
    getCharacterSubgoals("npc-1", "prepare-resume")[0]?.id === "write-experience",
    "Цели должны поддерживать несколько уровней вложенности.",
);
console.log("Иерархия целей и получение подцелей: OK");

const rootGoals = getCharacterRootGoals("npc-1");
assert(
    rootGoals.length === 2 &&
    rootGoals.every((goal) => goal.parentGoalId === undefined),
    "Корневой список должен содержать только цели без родителя.",
);
console.log("Получение корневых целей: OK");

const goalTree = getCharacterGoalTree("npc-1");
assert(
    goalTree.length === 2 &&
    goalTree[0]?.goal.id === "find-job" &&
    goalTree[0]?.subgoals[0]?.goal.id === "prepare-resume" &&
    goalTree[0]?.subgoals[0]?.subgoals[0]?.goal.id === "write-experience",
    "Дерево должно содержать всю вложенность целей.",
);
console.log("Построение полного дерева целей: OK");

assert(
    goalTree[0]?.subgoals[0]?.subgoals[0]?.subgoals.length === 0,
    "Последний уровень дерева не должен иметь фиктивных подцелей.",
);
console.log("Корректность конечных узлов дерева: OK");

assertThrows(
    () => addCharacterGoal("npc-2", createGoal({
        id: "foreign-child",
        description: "Чужая подцель",
        parentGoalId: "find-job",
        horizon: "short_term",
        priority: 10,
        createdAtMinute: 120,
    })),
    "Подцель не может ссылаться на цель другого персонажа.",
);
console.log("Изоляция иерархии между персонажами: OK");

assertThrows(
    () => updateCharacterGoal("npc-1", "find-job", {
        ...firstGoal,
        parentGoalId: "write-experience",
    }),
    "Изменение родителя не должно создавать цикл.",
);
console.log("Защита от циклических связей: OK");

assertThrows(
    () => addCharacterGoal("npc-1", createGoal({
        id: "orphan-goal",
        description: "Цель без родителя",
        parentGoalId: "missing-parent",
        horizon: "short_term",
        priority: 10,
        createdAtMinute: 120,
    })),
    "Нельзя добавлять цель с несуществующим родителем.",
);
console.log("Проверка существования родительской цели: OK");

assert(
    getCharacterGoals("npc-1").length === 4,
    "У одного персонажа может быть несколько целей.",
);
console.log("Несколько целей одного персонажа: OK");

assert(
    getCharacterGoal("npc-1", "find-job")?.description === "Найти работу",
    "Цель должна находиться по ID.",
);
console.log("Поиск цели по ID: OK");

addCharacterGoal("npc-2", firstGoal);

assert(
    getCharacterGoals("npc-2").length === 1 &&
    getCharacterGoals("npc-1").length === 4,
    "Цели разных персонажей должны храниться отдельно.",
);
console.log("Изоляция целей разных персонажей: OK");

assertThrows(
    () => addCharacterGoal("npc-1", firstGoal),
    "Нельзя добавлять повторный ID одному персонажу.",
);
console.log("Защита от повторного ID: OK");

const updatedGoal = updateGoalProgress(firstGoal, 40, 120);
updateCharacterGoal("npc-1", "find-job", updatedGoal);

assert(
    getCharacterGoal("npc-1", "find-job")?.progress === 40,
    "Обновлённое состояние цели должно сохраняться.",
);
console.log("Обновление цели: OK");

const prematureCompletion = updateGoalProgress(updatedGoal, 100, 140);

assertThrows(
    () => updateCharacterGoal("npc-1", "find-job", prematureCompletion),
    "Хранилище не должно завершать цель с незавершёнными обязательными подцелями.",
);
assert(
    getCharacterGoal("npc-1", "find-job")?.status === "active",
    "Отклонённая попытка завершения не должна менять состояние цели.",
);
console.log("Запрет преждевременного завершения родительской цели: OK");

const grandchild = getCharacterGoal("npc-1", "write-experience");
assert(grandchild !== undefined, "Вложенная цель должна существовать.");
updateCharacterGoal(
    "npc-1",
    "write-experience",
    changeGoalStatus(grandchild, "completed", 140),
);

const child = getCharacterGoal("npc-1", "prepare-resume");
assert(child !== undefined, "Обязательная подцель должна существовать.");
updateCharacterGoal(
    "npc-1",
    "prepare-resume",
    changeGoalStatus(child, "completed", 150),
);

const completedGoal = updateGoalProgress(updatedGoal, 100, 160);
updateCharacterGoal("npc-1", "find-job", completedGoal);

assert(
    getCharacterGoal("npc-1", "find-job")?.status === "completed" &&
    getCharacterGoals("npc-1").length === 4,
    "Завершённая цель должна оставаться в истории после выполнения подцелей.",
);
console.log("Завершение дерева снизу вверх и сохранение истории: OK");

assertThrows(
    () => updateCharacterGoal("npc-1", "find-job", {
        ...completedGoal,
        id: "different-id",
    }),
    "Нельзя менять ID существующей цели.",
);

assertThrows(
    () => updateCharacterGoal("npc-1", "missing-goal", firstGoal),
    "Нельзя обновлять отсутствующую цель.",
);
console.log("Проверка некорректных обновлений: OK");

const returnedGoal = getCharacterGoal("npc-1", "find-job");
assert(returnedGoal !== undefined, "Цель должна существовать.");

(returnedGoal as { description: string }).description = "Изменено снаружи";

assert(
    getCharacterGoal("npc-1", "find-job")?.description === "Найти работу",
    "Изменение возвращённого объекта не должно менять хранилище.",
);
console.log("Защита внутреннего состояния от внешнего изменения: OK");

// Приостановка одной цели не должна менять остальные активные цели.
pauseCharacterGoal("npc-1", "learn-cooking", 170);

assert(
    getCharacterGoal("npc-1", "learn-cooking")?.status === "paused" &&
    getCharacterGoal("npc-1", "find-job")?.status === "completed",
    "Приостановка одной цели не должна менять состояния других целей.",
);
console.log("Приостановка отдельной цели: OK");

resumeCharacterGoal("npc-1", "learn-cooking", 180);

assert(
    getCharacterGoal("npc-1", "learn-cooking")?.status === "active",
    "Приостановленная цель должна возвращаться в активное состояние.",
);
console.log("Возобновление цели: OK");

assertThrows(
    () => pauseCharacterGoal("npc-1", "find-job", 190),
    "Завершённую цель нельзя приостановить.",
);
assertThrows(
    () => resumeCharacterGoal("npc-1", "missing-goal", 190),
    "Нельзя возобновить отсутствующую цель.",
);
console.log("Защита некорректной приостановки и возобновления: OK");

// Проверка списка активных целей и сортировки по приоритету.
addCharacterGoal("npc-1", createGoal({
    id: "exercise",
    description: "Улучшить физическую форму",
    horizon: "medium_term",
    priority: 75,
    createdAtMinute: 185,
}));

addCharacterGoal("npc-1", createGoal({
    id: "visit-friend",
    description: "Навестить друга",
    horizon: "short_term",
    priority: 75,
    createdAtMinute: 185,
}));

const activeGoals = getActiveCharacterGoals("npc-1");

assert(
    activeGoals.map((goal) => goal.id).join(",") ===
        "exercise,visit-friend,learn-cooking",
    "Активные цели должны сортироваться по убыванию приоритета, сохраняя порядок при равенстве.",
);
assert(
    activeGoals.every((goal) => goal.status === "active"),
    "В списке активных целей не должно быть приостановленных или завершённых целей.",
);
console.log("Получение активных целей по приоритету: OK");

assert(
    getActiveCharacterGoals("unknown-npc").length === 0,
    "Для персонажа без хранилища должен возвращаться пустой список.",
);
console.log("Пустой список активных целей: OK");

removeCharacterGoals("npc-1");

assert(
    getCharacterGoals("npc-1").length === 0 &&
    getCharacterGoals("npc-2").length === 1,
    "Удаление целей одного персонажа не должно затрагивать остальных.",
);
console.log("Удаление целей персонажа: OK");

resetGoalStore();

assert(
    getCharacterGoals("npc-2").length === 0,
    "Сброс должен очищать всё хранилище.",
);
console.log("Полный сброс хранилища: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
