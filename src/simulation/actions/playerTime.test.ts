import {
    createCharacter,
} from "../character/characterState";

import {
    getCharacter,
    registerCharacter,
    resetPlayerCharacter,
} from "../character/store";

import {
    advancePlayerTimeBy,
} from "./playerTime";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ ОБЩЕГО ПРОДВИЖЕНИЯ ВРЕМЕНИ ПЕРСОНАЖЕЙ ===");

resetPlayerCharacter();
initializeGameTime(
    { year: 2026, month: 1, day: 1 },
    { hour: 8, minute: 0 },
);

const npc = createCharacter(
    "npc_time_test",
    "NPC для проверки времени",
    25,
);

registerCharacter(npc);

advancePlayerTimeBy(60);

const updatedNpc = getCharacter("npc_time_test");
const updatedPlayer = getCharacter("player");
const timeState = getGameTimeState();

assert(
    timeState.clock.totalMinutes === 60,
    "Мировые часы должны продвинуться ровно на один час.",
);

assert(
    updatedNpc?.needs.lastUpdatedMinute === 60,
    "Потребности NPC должны обновиться до общего игрового времени.",
);

assert(
    updatedPlayer?.needs.lastUpdatedMinute === 60,
    "Потребности игрока должны обновиться до общего игрового времени.",
);

assert(
    updatedNpc?.needs.needs.hunger !== npc.needs.needs.hunger,
    "Потребность NPC в еде должна измениться за прошедший час.",
);

console.log("Обновление игрока и NPC за один мировой час: OK");
console.log("Мировые часы продвигаются только один раз: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
