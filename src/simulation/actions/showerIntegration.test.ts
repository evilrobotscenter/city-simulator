import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "../character/store";

import {
    takeShower,
} from "./gameActions";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ДУША ===");

resetPlayerCharacter();

initializeGameTime(
    {
        year: 2026,
        month: 1,
        day: 1,
    },
    {
        hour: 8,
        minute: 0,
    },
);

const character = getPlayerCharacter();

updatePlayerCharacter({
    ...character,
    needs: {
        ...character.needs,
        lastUpdatedMinute: 0,
        needs: {
            ...character.needs.needs,
            hygiene: 30,
        },
    },
});

takeShower();

const updatedCharacter = getPlayerCharacter();
const timeState = getGameTimeState();

assert(
    timeState.clock.time.hour === 8 &&
    timeState.clock.time.minute === 20,
    "Душ должен занимать 20 минут.",
);

assert(
    updatedCharacter.needs.needs.hygiene === 79.95,
    `Ожидалось восстановление гигиены до 79.95, получено ${updatedCharacter.needs.needs.hygiene}.`,
);

assert(
    updatedCharacter.currentActivity === "standing",
    "После душа персонаж должен вернуться к стоянию.",
);

console.log("Расход игрового времени: OK");
console.log("Восстановление гигиены: OK");
console.log("Возвращение к обычной активности: OK");

console.log("=== ТЕСТ ДУША ПРОЙДЕН ===");