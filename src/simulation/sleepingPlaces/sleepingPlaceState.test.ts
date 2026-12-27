
import {
    registerSleepingPlace,
    getSleepingPlace,
    getSleepingPlacesByLocation,
    getAvailableSleepingPlaces,
    occupySleepingPlace,
    releaseSleepingPlace,
    setSleepingPlaceAvailability,
    clearSleepingPlaces,
} from "./sleepingPlaceState";

console.log("=== ТЕСТЫ СПАЛЬНЫХ МЕСТ ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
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

clearSleepingPlaces();

registerSleepingPlace({
    id: "bed_01",
    type: "bed",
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

console.log("Регистрация мест: OK");

assert(
    getSleepingPlacesByLocation("room_01").length === 2,
    "В комнате должно быть два спальных места.",
);

console.log("Поиск по локации: OK");

assert(
    getAvailableSleepingPlaces("room_01").length === 2,
    "Оба места должны быть свободны.",
);

console.log("Поиск свободных мест: OK");

expectError(
    () => registerSleepingPlace({
        id: "bed_01",
        type: "bed",
        locationId: "room_01",
        available: true,
        occupiedByCharacterId: null,
    }),
    "Повторная регистрация ID должна вызывать ошибку.",
);

console.log("Защита от дубликатов: OK");

occupySleepingPlace("bed_01", "character_01");

assert(
    getAvailableSleepingPlaces("room_01").length === 1,
    "После занятия кровати должен остаться один свободный диван.",
);

console.log("Занятие места: OK");

expectError(
    () => occupySleepingPlace("bed_01", "character_02"),
    "Нельзя занять уже занятую кровать.",
);

console.log("Защита от повторного занятия: OK");

expectError(
    () => releaseSleepingPlace("bed_01", "character_02"),
    "Нельзя освободить чужое место.",
);

console.log("Защита от освобождения чужого места: OK");

expectError(
    () => setSleepingPlaceAvailability("bed_01", false),
    "Нельзя отключить занятое место.",
);

console.log("Защита занятого места: OK");

releaseSleepingPlace("bed_01", "character_01");

assert(
    getAvailableSleepingPlaces("room_01").length === 2,
    "После освобождения кровати оба места должны быть доступны.",
);

console.log("Освобождение места: OK");

setSleepingPlaceAvailability("sofa_01", false);

assert(
    getAvailableSleepingPlaces("room_01").length === 1,
    "Недоступный диван не должен появляться в списке свободных мест.",
);

console.log("Управление доступностью: OK");

assert(
    getSleepingPlace("bed_01")?.occupiedByCharacterId === null,
    "Кровать должна оставаться свободной.",
);

console.log("Получение состояния места: OK");

clearSleepingPlaces();

assert(
    getSleepingPlacesByLocation("room_01").length === 0,
    "После очистки спальных мест список должен быть пустым.",
);

console.log("Очистка состояния: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
