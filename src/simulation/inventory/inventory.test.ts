import {
    createInventory,
    addItem,
    removeItem,
    getItemQuantity,
    addContainer,
    removeContainer,
    getContainer,
} from "./index";

import {
    createWaterBottle,
    fillContainer,
} from "../liquids";

console.log("=== ТЕСТЫ ИНВЕНТАРЯ ===");

let inventory = createInventory("test-character");

if (inventory.items.length !== 0) {
    throw new Error("Новый инвентарь должен быть пустым.");
}

if (inventory.containers.length !== 0) {
    throw new Error("Новый инвентарь не должен содержать ёмкости.");
}

// Проверка добавления предметов

inventory = addItem(inventory, "sandwich", 7);

if (getItemQuantity(inventory, "sandwich") !== 7) {
    throw new Error("Ошибка добавления сэндвичей.");
}

const sandwichStacks = inventory.items.filter(
    (item) => item.itemId === "sandwich",
);

if (
    sandwichStacks.length !== 2 ||
    sandwichStacks[0].quantity !== 5 ||
    sandwichStacks[1].quantity !== 2
) {
    throw new Error("Ошибка разделения предметов на стопки.");
}

inventory = addItem(inventory, "soap", 1);

if (getItemQuantity(inventory, "soap") !== 1) {
    throw new Error("Ошибка добавления мыла.");
}

// Проверка удаления предметов

inventory = removeItem(inventory, "sandwich", 2);

if (getItemQuantity(inventory, "sandwich") !== 5) {
    throw new Error("Ошибка удаления сэндвичей.");
}

let insufficientItemsError = false;

try {
    removeItem(inventory, "sandwich", 10);
} catch {
    insufficientItemsError = true;
}

if (!insufficientItemsError) {
    throw new Error("Не сработала проверка недостатка предметов.");
}

// Проверка добавления бутылки

let bottle = createWaterBottle("test-water-bottle");

bottle = fillContainer(bottle, "water", 500);

inventory = addContainer(inventory, bottle);

if (inventory.containers.length !== 1) {
    throw new Error("Ошибка добавления ёмкости.");
}

// Проверка поиска бутылки

const foundBottle = getContainer(
    inventory,
    "test-water-bottle",
);

if (
    !foundBottle ||
    foundBottle.currentVolumeMl !== 500 ||
    foundBottle.liquidId !== "water"
) {
    throw new Error("Ошибка поиска ёмкости.");
}

// Проверка защиты от дублирования

let duplicateContainerError = false;

try {
    inventory = addContainer(inventory, bottle);
} catch {
    duplicateContainerError = true;
}

if (!duplicateContainerError) {
    throw new Error("Не сработала защита от дублирования ёмкости.");
}

// Проверка удаления бутылки

inventory = removeContainer(
    inventory,
    "test-water-bottle",
);

if (inventory.containers.length !== 0) {
    throw new Error("Ошибка удаления ёмкости.");
}

if (getContainer(inventory, "test-water-bottle")) {
    throw new Error("Удалённая ёмкость всё ещё находится в инвентаре.");
}

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");