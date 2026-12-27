import {
    createCharacter,
} from "./characterState";

import {
    getAllCharacters,
    getCharacter,
    getPlayerCharacter,
    registerCharacter,
    removeCharacter,
    resetPlayerCharacter,
    updateCharacter,
} from "./store";

import {
    getCharacterLocation,
    registerCharacterLocation,
} from "../world/movement";

import {
    addCharacterGoal,
    getCharacterGoals,
} from "../ai/goals/goalStore";

import {
    createGoal,
} from "../ai/goals/goalLifecycle";

import {
    addCharacterMotivationConflictContextFactor,
    getCharacterMotivationConflictContextFactorCount,
} from "../motivation/motivationConflictContextStore";

import {
    addCharacterMotivationHistoryRecord,
    getCharacterMotivationHistoryCount,
} from "../motivation/motivationHistoryStore";

import {
    addCharacterPersonalityFeatureHistoryRecord,
    getCharacterPersonalityFeatureHistoryCount,
} from "../personality/personalityFeatureHistoryStore";

import {
    registerSchedule,
    getSchedule,
} from "../schedule/scheduleStore";

import type {
    ScheduleEntry,
} from "../schedule/types";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function expectError(
    action: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ОБЩЕГО ХРАНИЛИЩА ПЕРСОНАЖЕЙ ===");

resetPlayerCharacter();

const player = getPlayerCharacter();
const npc = createCharacter(
    "npc_test_1",
    "Тестовый NPC",
    25,
);

const originalInventoryItems = npc.inventory.items.map((item) => ({ ...item }));

registerCharacter(npc);
registerCharacterLocation("npc_test_1", "harbor");

assert(
    getCharacterGoals("player").length === 0 &&
    getCharacterGoals("npc_test_1").length === 0,
    "При регистрации персонажа должно создаваться пустое хранилище целей.",
);

addCharacterGoal("npc_test_1", createGoal({
    id: "npc-test-goal",
    description: "Найти жильё",
    horizon: "medium_term",
    priority: 70,
    createdAtMinute: 0,
}));

assert(
    getCharacterGoals("npc_test_1").length === 1,
    "NPC должен получать и хранить собственные цели.",
);

assert(
    getCharacter("npc_test_1")?.name === "Тестовый NPC",
    "Зарегистрированный NPC должен находиться по ID.",
);

assert(
    getAllCharacters().length === 2,
    "Общий реестр должен содержать игрока и NPC.",
);

assert(
    getCharacter("player")?.id === player.id,
    "Регистрация NPC не должна заменять состояние игрока.",
);

console.log("Регистрация NPC рядом с игроком: OK");

expectError(
    () => registerCharacter(npc),
    "Нельзя повторно регистрировать один и тот же ID.",
);

console.log("Защита от повторной регистрации: OK");

// Регистрация не должна сохранять ссылку на переданный вызывающим кодом объект.
npc.name = "Подменённое имя";
npc.needs.needs.hunger = 0;
npc.inventory.items.push({
    itemId: "external-item",
    quantity: 1,
});

const registeredNpc = getCharacter("npc_test_1");

assert(
    registeredNpc?.name === "Тестовый NPC" &&
    registeredNpc.needs.needs.hunger === 85 &&
    registeredNpc.inventory.items.length === originalInventoryItems.length &&
    registeredNpc.inventory.items.every((item, index) =>
        item.itemId === originalInventoryItems[index].itemId &&
        item.quantity === originalInventoryItems[index].quantity
    ),
    "Изменение исходного объекта после регистрации не должно менять хранилище.",
);

console.log("Изоляция входного объекта при регистрации: OK");

// Геттер должен возвращать независимую копию, включая вложенные объекты и массивы.
const exposedNpc = getCharacter("npc_test_1");

assert(exposedNpc !== undefined, "Снимок NPC должен существовать.");

exposedNpc.needs.needs.hunger = 1;
exposedNpc.inventory.items.push({
    itemId: "injected-item",
    quantity: 1,
});
exposedNpc.health.injuries.push({
    id: "injected-injury",
    name: "Поддельная травма",
    description: "Изменение через внешнюю ссылку.",
    severity: "minor",
    damage: 1,
    bleeding: false,
    pain: 0,
    occurredAt: 0,
    requiresTreatment: false,
    recoveryProgress: 0,
});

const npcAfterGetterMutation = getCharacter("npc_test_1");

assert(
    npcAfterGetterMutation?.needs.needs.hunger === 85 &&
    npcAfterGetterMutation.inventory.items.length === originalInventoryItems.length &&
    npcAfterGetterMutation.inventory.items.every((item, index) =>
        item.itemId === originalInventoryItems[index].itemId &&
        item.quantity === originalInventoryItems[index].quantity
    ) &&
    npcAfterGetterMutation.health.injuries.length === 0,
    "Изменение вложенных данных полученного снимка не должно менять хранилище.",
);

console.log("Защита вложенных данных при чтении: OK");

// Список персонажей также должен состоять из независимых снимков.
const allCharacters = getAllCharacters();
const npcFromList = allCharacters.find(
    (character) => character.id === "npc_test_1",
);

assert(npcFromList !== undefined, "NPC должен находиться в общем списке.");

npcFromList.body.weightKg = 999;
npcFromList.inventory.items.push({
    itemId: "list-injected-item",
    quantity: 1,
});

const npcAfterListMutation = getCharacter("npc_test_1");

assert(
    npcAfterListMutation !== undefined,
    "NPC должен оставаться в хранилище после изменения снимка общего списка.",
);

assert(
    npcAfterListMutation.body.weightKg === 58 &&
    npcAfterListMutation.inventory.items.length === originalInventoryItems.length &&
    npcAfterListMutation.inventory.items.every((item, index) =>
        item.itemId === originalInventoryItems[index].itemId &&
        item.quantity === originalInventoryItems[index].quantity
    ),
    "Изменение элемента общего списка не должно менять хранилище.",
);

console.log("Защита снимков общего списка: OK");

// Обновление сохраняет копию и не оставляет внешних ссылок на вложенные данные.
const currentNpc = getCharacter("npc_test_1");

assert(currentNpc !== undefined, "Перед обновлением NPC должен существовать.");

const updatedNpc = {
    ...currentNpc,
    name: "Обновлённый NPC",
};

updateCharacter("npc_test_1", updatedNpc);

assert(
    getCharacter("npc_test_1")?.name === "Обновлённый NPC",
    "Состояние NPC должно обновляться по его ID.",
);

updatedNpc.needs.needs.thirst = 0;

assert(
    getCharacter("npc_test_1")?.needs.needs.thirst === 90,
    "Изменение объекта после обновления не должно менять хранилище.",
);

assert(
    getPlayerCharacter().name === player.name,
    "Обновление NPC не должно менять игрока.",
);

console.log("Независимое обновление состояния: OK");
console.log("Изоляция входного объекта при обновлении: OK");

expectError(
    () => updateCharacter("missing_npc", npc),
    "Нельзя обновлять незарегистрированного персонажа.",
);

expectError(
    () => updateCharacter("npc_test_1", {
        ...npc,
        id: "another_id",
    }),
    "Нельзя подменять ID персонажа при обновлении.",
);

console.log("Проверка некорректного обновления: OK");

registerSchedule("npc_test_1", [{
    id: "npc-test-work",
    type: "work",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
    startMinuteOfDay: 540,
    durationMinutes: 480,
    priority: 80,
    flexibility: 10,
} satisfies ScheduleEntry]);

addCharacterMotivationConflictContextFactor("npc_test_1", {
    id: "temporary-pressure",
    conflictRuleId: "career-family",
    impact: 25,
    description: "Временное обстоятельство для проверки удаления.",
});

addCharacterMotivationHistoryRecord({
    id: "npc-test-motivation-history",
    characterId: "npc_test_1",
    motivationId: "family",
    previous: { enabled: false, importance: 50 },
    current: { enabled: true, importance: 60 },
    reason: "Тестовая запись истории.",
    occurredAtMinute: 10,
});

addCharacterPersonalityFeatureHistoryRecord({
    id: "npc-test-personality-history",
    characterId: "npc_test_1",
    featureId: "fearOfAbandonment",
    previous: 20,
    current: 25,
    reason: "Тестовая запись истории.",
    occurredAtMinute: 10,
});

addCharacterGoal("player", createGoal({
    id: "player-preserved-goal",
    description: "Найти любимое место в городе",
    horizon: "long_term",
    priority: 60,
    createdAtMinute: 0,
}));

removeCharacter("npc_test_1");

assert(
    getCharacter("npc_test_1") === undefined,
    "Удалённый NPC не должен оставаться в реестре.",
);

assert(
    getCharacterLocation("npc_test_1") === undefined,
    "При удалении NPC его положение в мире тоже должно удаляться.",
);

assert(
    getCharacter("player") !== undefined,
    "Удаление NPC не должно затрагивать игрока.",
);

assert(
    getCharacterGoals("npc_test_1").length === 0 &&
    getCharacterGoals("player").length === 1,
    "При удалении NPC должны удаляться только его цели, сохраняя цели игрока.",
);

assert(
    getSchedule("npc_test_1") === undefined &&
    getCharacterMotivationConflictContextFactorCount("npc_test_1") === 0,
    "При удалении NPC должны удаляться его расписание и действующие обстоятельства.",
);

assert(
    getCharacterMotivationHistoryCount("npc_test_1") === 1 &&
    getCharacterPersonalityFeatureHistoryCount("npc_test_1") === 1,
    "Удаление NPC не должно уничтожать его исторические записи.",
);

expectError(
    () => registerCharacter(createCharacter("npc_test_1", "Новый персонаж с чужим ID", 22)),
    "ID удалённого NPC нельзя повторно использовать до полного сброса симуляции.",
);

expectError(
    () => removeCharacter("player"),
    "Игрока нельзя удалить отдельно от полного сброса.",
);

console.log("Удаление NPC без влияния на игрока: OK");

resetPlayerCharacter();

assert(
    getAllCharacters().length === 1 &&
    getCharacter("player") !== undefined,
    "Полный сброс должен оставить только нового игрока.",
);

assert(
    getCharacterGoals("player").length === 0,
    "Полный сброс должен очищать цели старого игрока.",
);

assert(
    getCharacterMotivationHistoryCount("npc_test_1") === 0 &&
    getCharacterPersonalityFeatureHistoryCount("npc_test_1") === 0,
    "Полный сброс должен очищать исторические хранилища.",
);

registerCharacter(createCharacter("npc_test_1", "Новый NPC после сброса", 22));
assert(
    getCharacter("npc_test_1")?.name === "Новый NPC после сброса",
    "Полный сброс должен освобождать ID удалённых персонажей.",
);
removeCharacter("npc_test_1");

console.log("Полный сброс и освобождение ID: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
