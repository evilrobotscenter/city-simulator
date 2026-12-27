import {
    getPlayerCharacter,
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

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ПИТЬЯ ВОДЫ ===");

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

const initialCharacter = getPlayerCharacter();

const initialWaterVolume =
    initialCharacter.inventory.containers[0].currentVolumeMl;

drinkWater();

const updatedCharacter = getPlayerCharacter();
const timeState = getGameTimeState();

const updatedWaterVolume =
    updatedCharacter.inventory.containers[0].currentVolumeMl;

assert(
    timeState.clock.time.hour === 8 &&
    timeState.clock.time.minute === 5,
    "Питьё должно занимать 5 минут.",
);

assert(
    updatedWaterVolume === initialWaterVolume - 250,
    "После питья должно быть израсходовано 250 мл воды.",
);

assert(
    updatedCharacter.needs.needs.thirst > 0,
    "Уровень жажды должен оставаться корректным.",
);

assert(
    updatedCharacter.currentActivity === "standing",
    "После питья персонаж должен оставаться в обычном состоянии.",
);

console.log("Расход игрового времени: OK");
console.log("Расход воды: OK");
console.log("Состояние персонажа: OK");

console.log("=== ТЕСТ ПИТЬЯ ВОДЫ ПРОЙДЕН ===");