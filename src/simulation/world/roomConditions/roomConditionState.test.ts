import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerRoomCondition,
    getRoomCondition,
    changeRoomCleanliness,
    changeRoomDirtyDishes,
    useCleanDish,
    washDirtyDishes,
    clearRoomConditions,
} from "./roomConditionState";

import {
    DEFAULT_DISH_CAPACITY,
    MAX_DISHES_PER_WASH,
} from "./types";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(message);
    }
}

function expectError(action: () => void, message: string): void {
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

const initialCondition = getRoomCondition("kitchen");

assert(initialCondition?.cleanliness === 100, "Новое помещение должно начинать со 100% чистоты.");
assert(initialCondition?.cleanDishes === DEFAULT_DISH_CAPACITY, "Новая кухня должна иметь полный запас чистой посуды.");
assert(initialCondition?.dirtyDishes === 0, "В новом помещении не должно быть грязной посуды.");
assert(initialCondition?.dishCapacity === DEFAULT_DISH_CAPACITY, "Вместимость посуды должна быть равна установленному запасу.");

console.log("Начальное состояние помещения и запас посуды: OK");

expectError(
    () => registerRoomCondition("kitchen"),
    "Повторная регистрация состояния должна запрещаться.",
);

console.log("Защита от повторной регистрации: OK");

if (initialCondition) {
    initialCondition.cleanliness = 0;
    initialCondition.cleanDishes = 0;
    initialCondition.dirtyDishes = 99;
}

const unchangedCondition = getRoomCondition("kitchen");

assert(
    unchangedCondition?.cleanliness === 100 &&
    unchangedCondition.cleanDishes === DEFAULT_DISH_CAPACITY &&
    unchangedCondition.dirtyDishes === 0,
    "Получение состояния не должно позволять менять хранилище напрямую.",
);

console.log("Защита от внешней мутации: OK");

assert(changeRoomCleanliness("kitchen", -25).cleanliness === 75, "Отрицательное изменение должно загрязнять помещение.");
assert(changeRoomCleanliness("kitchen", 10).cleanliness === 85, "Положительное изменение должно очищать помещение.");

changeRoomCleanliness("kitchen", -500);
assert(getRoomCondition("kitchen")?.cleanliness === 0, "Чистота не должна опускаться ниже нуля.");

changeRoomCleanliness("kitchen", 500);
assert(getRoomCondition("kitchen")?.cleanliness === 100, "Чистота не должна превышать ста.");

console.log("Изменение и ограничение чистоты: OK");

const withDirtyDishes = changeRoomDirtyDishes("kitchen", 3);
assert(withDirtyDishes.cleanDishes === 9 && withDirtyDishes.dirtyDishes === 3, "Использование посуды должно переводить её из чистой в грязную.");

const afterPartialWash = changeRoomDirtyDishes("kitchen", -1);
assert(afterPartialWash.cleanDishes === 10 && afterPartialWash.dirtyDishes === 2, "Возврат грязной посуды должен восстанавливать чистый запас.");

const afterFullWash = changeRoomDirtyDishes("kitchen", -10);
assert(afterFullWash.cleanDishes === DEFAULT_DISH_CAPACITY && afterFullWash.dirtyDishes === 0, "Нельзя получить больше посуды, чем предусмотрено вместимостью.");

console.log("Сохранение общего количества посуды: OK");

for (let i = 0; i < DEFAULT_DISH_CAPACITY; i++) {
    useCleanDish("kitchen");
}

const exhaustedKitchen = getRoomCondition("kitchen");
assert(exhaustedKitchen?.cleanDishes === 0, "После использования всего запаса чистой посуды он должен закончиться.");
assert(exhaustedKitchen?.dirtyDishes === DEFAULT_DISH_CAPACITY, "Вся использованная посуда должна стать грязной.");

expectError(
    () => useCleanDish("kitchen"),
    "Нельзя использовать посуду, если чистого запаса нет.",
);

console.log("Исчерпание чистой посуды: OK");

const washedBatch = washDirtyDishes("kitchen", 99);
assert(washedBatch.cleanDishes === MAX_DISHES_PER_WASH, "За одно действие должно мыться не более трёх единиц.");
assert(washedBatch.dirtyDishes === DEFAULT_DISH_CAPACITY - MAX_DISHES_PER_WASH, "После мытья грязный запас должен уменьшиться на размер партии.");

const washedRemainder = washDirtyDishes("kitchen");
assert(washedRemainder.cleanDishes === MAX_DISHES_PER_WASH * 2, "Следующее действие должно вымыть ещё не более трёх единиц.");

console.log("Ограничение партии мытья посуды: OK");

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
expectError(
    () => washDirtyDishes("kitchen", -1),
    "Нельзя мыть отрицательное количество посуды.",
);

console.log("Проверка некорректных данных: OK");

clearRoomConditions();
assert(getRoomCondition("kitchen") === undefined, "Очистка должна удалять состояния всех помещений.");

console.log("Очистка хранилища: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");

clearLocations();
