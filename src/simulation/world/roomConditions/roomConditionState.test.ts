import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerRoomCondition,
    getRoomCondition,
    changeRoomCleanliness,
    clearRoomConditions,
} from "./roomConditionState";

function assert(
    condition: boolean,
    message: string,
): void {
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

function registerTestRoom(id: string): void {
    registerLocation({
        id,
        name: id,
        description: "Тестовое помещение.",
        type: "room",
        parentLocationId: null,
        accessible: true,
    });
}

console.log("=== ТЕСТЫ СОСТОЯНИЯ ЧИСТОТЫ ПОМЕЩЕНИЙ ===");

clearRoomConditions();
clearLocations();

registerTestRoom("kitchen");

registerRoomCondition("kitchen");

assert(
    getRoomCondition("kitchen")?.cleanliness === 100,
    "Новое помещение должно начинать со 100% чистоты.",
);

console.log("Чистота нового помещения: OK");

expectError(
    () => registerRoomCondition("kitchen"),
    "Повторная регистрация состояния должна запрещаться.",
);

console.log("Защита от повторной регистрации: OK");

const initialCondition = getRoomCondition("kitchen");

assert(
    initialCondition !== undefined,
    "Состояние помещения должно существовать.",
);

if (initialCondition) {
    initialCondition.cleanliness = 0;
}

assert(
    getRoomCondition("kitchen")?.cleanliness === 100,
    "Получение состояния не должно позволять менять хранилище напрямую.",
);

console.log("Защита от внешней мутации: OK");

const dirtyCondition = changeRoomCleanliness("kitchen", -25);

assert(
    dirtyCondition.cleanliness === 75,
    "Отрицательное изменение должно загрязнять помещение.",
);

console.log("Загрязнение помещения: OK");

const cleanCondition = changeRoomCleanliness("kitchen", 10);

assert(
    cleanCondition.cleanliness === 85,
    "Положительное изменение должно очищать помещение.",
);

console.log("Очистка помещения: OK");

changeRoomCleanliness("kitchen", -500);

assert(
    getRoomCondition("kitchen")?.cleanliness === 0,
    "Чистота не должна опускаться ниже нуля.",
);

changeRoomCleanliness("kitchen", 500);

assert(
    getRoomCondition("kitchen")?.cleanliness === 100,
    "Чистота не должна превышать ста.",
);

console.log("Ограничение диапазона 0–100: OK");

expectError(
    () => registerRoomCondition("missing"),
    "Нельзя регистрировать состояние несуществующего помещения.",
);

expectError(
    () => changeRoomCleanliness("missing", -10),
    "Нельзя менять состояние незарегистрированного помещения.",
);

expectError(
    () => changeRoomCleanliness("kitchen", Number.NaN),
    "Нельзя передавать некорректное изменение чистоты.",
);

console.log("Проверка некорректных данных: OK");

clearRoomConditions();

assert(
    getRoomCondition("kitchen") === undefined,
    "Очистка должна удалять состояния всех помещений.",
);

console.log("Очистка хранилища: OK");

clearLocations();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
