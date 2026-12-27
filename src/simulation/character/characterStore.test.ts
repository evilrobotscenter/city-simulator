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

function assert(
    condition: boolean,
    message: string,
): void {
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

const updatedNpc = {
    ...npc,
    name: "Обновлённый NPC",
};

updateCharacter("npc_test_1", updatedNpc);

assert(
    getCharacter("npc_test_1")?.name === "Обновлённый NPC",
    "Состояние NPC должно обновляться по его ID.",
);

assert(
    getPlayerCharacter().name === player.name,
    "Обновление NPC не должно менять игрока.",
);

console.log("Независимое обновление состояния: OK");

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

console.log("Полный сброс реестра и целей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
