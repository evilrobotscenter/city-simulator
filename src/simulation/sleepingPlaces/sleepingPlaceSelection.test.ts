
import {
    registerSleepingPlace,
    occupySleepingPlace,
    clearSleepingPlaces,
} from "./sleepingPlaceState";

import {
    selectBestSleepingPlace,
} from "./sleepingPlaceSelection";

console.log("=== ТЕСТЫ ВЫБОРА СПАЛЬНОГО МЕСТА ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

clearSleepingPlaces();

registerSleepingPlace({
    id: "floor_01",
    type: "floor",
    locationId: "room_01",
    available: true,
    occupiedByCharacterId: null,
});

registerSleepingPlace({
    id: "sofa_01",
    type: "sofa",
    locationId: "room_01",
    available: true,
    occupiedByCharacterId: null,
});

registerSleepingPlace({
    id: "bed_01",
    type: "bed",
    locationId: "room_01",
    available: true,
    occupiedByCharacterId: null,
});

const bestPlace = selectBestSleepingPlace("room_01");

assert(
    bestPlace?.id === "bed_01",
    "При наличии кровати должна выбираться кровать.",
);

console.log("Приоритет кровати: OK");

occupySleepingPlace("bed_01", "character_01");

const secondPlace = selectBestSleepingPlace("room_01");

assert(
    secondPlace?.id === "sofa_01",
    "Если кровать занята, должен выбираться диван.",
);

console.log("Выбор дивана при занятой кровати: OK");

occupySleepingPlace("sofa_01", "character_02");

const thirdPlace = selectBestSleepingPlace("room_01");

assert(
    thirdPlace?.id === "floor_01",
    "Если кровать и диван заняты, должен выбираться пол.",
);

console.log("Выбор пола при занятых кровати и диване: OK");

occupySleepingPlace("floor_01", "character_03");

const noPlace = selectBestSleepingPlace("room_01");

assert(
    noPlace === null,
    "Если все места заняты, результат должен быть null.",
);

console.log("Отсутствие свободных мест: OK");

const otherLocation = selectBestSleepingPlace("room_02");

assert(
    otherLocation === null,
    "В другой локации не должно находиться спальных мест.",
);

console.log("Проверка другой локации: OK");

clearSleepingPlaces();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
