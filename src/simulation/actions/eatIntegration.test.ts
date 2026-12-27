import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "../character/store";

import {
    eat,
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

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ПРИЁМА ПИЩИ ===");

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
            hunger: 30,
        },
    },
});

eat();

const updatedCharacter = getPlayerCharacter();
const timeState = getGameTimeState();

assert(
    timeState.clock.time.hour === 8 &&
    timeState.clock.time.minute === 25,
    "Приём пищи должен занимать 25 минут.",
);

assert(
    updatedCharacter.needs.needs.hunger > 30,
    "После еды уровень голода должен уменьшиться.",
);

assert(
    updatedCharacter.currentActivity === "standing",
    "После еды персонаж должен оставаться в обычном состоянии.",
);

console.log("Расход игрового времени: OK");
console.log("Уменьшение голода: OK");
console.log("Состояние персонажа: OK");

console.log("=== ТЕСТ ПРИЁМА ПИЩИ ПРОЙДЕН ===");