import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerRoomCondition,
    getRoomCondition,
    changeRoomCleanliness,
    changeRoomDirtyDishes,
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

console.log("=== ТЕСТЫ СОСТОЯНИЯ ПОМЕЩЕНИЙ ===");

clearRoomConditions();
clearLocations();

registerTestRoom("kitchen");

registerRoomCondition("kitchen");

assert(
    getRoomCondition("kitchen")?.cleanliness === 100,
    "Новое помещение должно начинать со 100% чистоты.",
);

assert(
    getRoomCondition("kitchen")?.dirtyDishes === 0,
    "В новом помещении не должно быть грязной посуды.",
);

console.log("Начальное состояние помещения: OK");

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
    initialCondition.dirtyDishes = 99;
}

assert(
    getRoomCondition("kitchen")?.cleanliness === 100 &&
    getRoomCondition("kitchen")?.dirtyDishes === 0,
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

console.log("Ограничение чистоты диапазоном 0–100: OK");

const withDirtyDishes = changeRoomDirtyDishes("kitchen", 3);

assert(
    withDirtyDishes.dirtyDishes === 3,
    "Положительное изменение должно добавлять грязную посуду.",
);

const afterWashing = changeRoomDirtyDishes("kitchen", -1);

assert(
    afterWashing.dirtyDishes === 2,
    "Отрицательное изменение должно уменьшать количество грязной посуды.",
);

changeRoomDirtyDishes("kitchen", -10);

assert(
    getRoomCondition("kitchen")?.dirtyDishes === 0,
    "Количество грязной посуды не должно становиться отрицательным.",
);

console.log("Добавление и удаление грязной посуды: OK");
console.log("Ограничение количества посуды снизу: OK");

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

expectError(
    () => changeRoomDirtyDishes("kitchen", 1.5),
    "Количество посуды должно изменяться целым числом.",
);

expectError(
    () => changeRoomDirtyDishes("kitchen", Number.NaN),
    "Нельзя передавать некорректное изменение количества посуды.",
);

expectError(
    () => changeRoomDirtyDishes("missing", 1),
    "Нельзя менять посуду в незарегистрированном помещении.",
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
