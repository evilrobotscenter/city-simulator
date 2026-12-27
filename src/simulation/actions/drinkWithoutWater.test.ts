import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "../character/store";

import {
    drinkWater,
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

console.log("=== ТЕСТ ПИТЬЯ БЕЗ ВОДЫ ===");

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
    inventory: {
        ...character.inventory,
        containers: [],
    },
});

drinkWater();

const updatedTime = getGameTimeState();
const updatedCharacter = getPlayerCharacter();

assert(
    updatedTime.clock.time.hour === 8 &&
    updatedTime.clock.time.minute === 0,
    "Без воды игровое время не должно расходоваться.",
);

assert(
    updatedCharacter.currentActivity === "standing",
    "Активность персонажа не должна измениться.",
);

console.log("Отсутствие воды: OK");
console.log("Время не расходуется: OK");
console.log("Состояние персонажа: OK");

console.log("=== ТЕСТ ПРОЙДЕН ===");