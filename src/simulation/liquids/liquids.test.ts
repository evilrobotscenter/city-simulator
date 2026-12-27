import {
    createLiquidContainer,
    createWaterBottle,
    fillContainer,
    emptyContainer,
    consumeLiquid,
    transferLiquid,
} from "./index";

console.log("=== ТЕСТЫ ЖИДКОСТЕЙ ===");

// Создание многоразовой бутылки
let waterBottle = createWaterBottle("water-bottle-1");

if (
    waterBottle.capacityMl !== 500 ||
    waterBottle.currentVolumeMl !== 0 ||
    waterBottle.liquidId !== null
) {
    throw new Error("Ошибка создания многоразовой бутылки.");
}

waterBottle = fillContainer(
    waterBottle,
    "water",
    500,
);

if (
    waterBottle.currentVolumeMl !== 500 ||
    waterBottle.liquidId !== "water"
) {
    throw new Error("Ошибка наполнения многоразовой бутылки.");
}

// Создание ёмкостей
let bottle = createLiquidContainer("bottle-1", 500);
let canister = createLiquidContainer("canister-1", 2000);

if (bottle.currentVolumeMl !== 0 || bottle.liquidId !== null) {
    throw new Error("Ошибка создания пустой бутылки.");
}

// Наполнение
bottle = fillContainer(bottle, "water", 500);

if (bottle.currentVolumeMl !== 500) {
    throw new Error("Ошибка наполнения бутылки.");
}

// Частичное использование
bottle = consumeLiquid(bottle, 200);

if (bottle.currentVolumeMl !== 300) {
    throw new Error("Ошибка расхода жидкости.");
}

// Переливание
const transferResult = transferLiquid(
    bottle,
    canister,
    200,
);

bottle = transferResult.source;
canister = transferResult.target;

if (
    transferResult.transferredMl !== 200 ||
    bottle.currentVolumeMl !== 100 ||
    canister.currentVolumeMl !== 200
) {
    throw new Error("Ошибка переливания жидкости.");
}

// Полное опустошение
bottle = emptyContainer(bottle);

if (bottle.currentVolumeMl !== 0 || bottle.liquidId !== null) {
    throw new Error("Ошибка опустошения ёмкости.");
}

// Проверка запрета смешивания
let mixingError = false;

try {
    fillContainer(canister, "gasoline", 100);
} catch {
    mixingError = true;
}

if (!mixingError) {
    throw new Error("Не сработала защита от смешивания жидкостей.");
}

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");