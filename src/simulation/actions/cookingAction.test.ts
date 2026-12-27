import {
    cook,
} from "./gameActions";

import {
    getPlayerCharacter,
    resetPlayerCharacter,
} from "../character";

import {
    updatePlayerCharacter,
} from "../character/store";

import {
    addItem,
    getItemQuantity,
} from "../inventory";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import {
    registerLocation,
    getLocation,
} from "../world/locations";

import {
    registerLocationConnection,
} from "../world/connections";

import {
    moveCharacter,
} from "../world/movement";

import {
    changeRoomDirtyDishes,
    getRoomCondition,
    registerRoomCondition,
} from "../world/roomConditions";


function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}


function resetTestState(): void {
    resetPlayerCharacter();

    initializeGameTime(
        { year: 2026, month: 1, day: 1 },
        { hour: 8, minute: 0 },
    );
}


function registerTestKitchen(): void {
    if (!getLocation("test_kitchen")) {
        registerLocation({
            id: "test_kitchen",
            name: "Тестовая кухня",
            description: "Кухня для интеграционных тестов.",
            type: "room",
            parentLocationId: "harbor",
            accessible: true,
            purpose: "kitchen",
        });

        registerLocationConnection({
            fromLocationId: "harbor",
            toLocationId: "test_kitchen",
            bidirectional: true,
            distanceMeters: 10,
        });

        registerRoomCondition("test_kitchen");
    }

    const result = moveCharacter(
        "player",
        "test_kitchen",
    );

    assert(
        result.success,
        "Героиня должна переместиться на тестовую кухню.",
    );
}


function testSimpleRecipeWithoutKitchen(): void {
    console.log("\n--- Простой рецепт без кухни ---");

    resetTestState();

    let character = getPlayerCharacter();

    let inventory = addItem(
        character.inventory,
        "bread",
        1,
    );

    inventory = addItem(
        inventory,
        "cheese",
        1,
    );

    updatePlayerCharacter({
        ...character,
        inventory,
    });

    character = getPlayerCharacter();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    const initialEnergy =
        character.needs.needs.energy;

    cook("cheese_sandwich");

    character = getPlayerCharacter();

    assert(
        getItemQuantity(character.inventory, "bread") === 0,
        "Хлеб должен быть израсходован.",
    );

    assert(
        getItemQuantity(character.inventory, "cheese") === 0,
        "Сыр должен быть израсходован.",
    );

    assert(
        getItemQuantity(
            character.inventory,
            "cheese_sandwich",
        ) === 1,
        "В инвентаре должен появиться бутерброд с сыром.",
    );

    assert(
        getGameTimeState().clock.totalMinutes > initialTime,
        "Приготовление должно продвинуть игровое время.",
    );

    assert(
        character.needs.needs.energy < initialEnergy,
        "Во время готовки должна расходоваться энергия.",
    );

    assert(
        character.currentActivity === "standing",
        "После готовки героиня должна вернуться к стоянию.",
    );

    console.log("Приготовление без кухни: OK");
    console.log("Списание ингредиентов: OK");
    console.log("Получение готового блюда: OK");
    console.log("Продвижение времени: OK");
    console.log("Расход энергии: OK");
    console.log("Возврат к стоянию: OK");
}


function testKitchenRequired(): void {
    console.log("\n--- Проверка обязательности кухни ---");

    resetTestState();

    let character = getPlayerCharacter();

    const inventory = addItem(
        character.inventory,
        "eggs",
        2,
    );

    updatePlayerCharacter({
        ...character,
        inventory,
    });

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    cook("fried_eggs");

    character = getPlayerCharacter();

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "Без кухни игровое время не должно изменяться.",
    );

    assert(
        getItemQuantity(character.inventory, "eggs") === 2,
        "Без кухни яйца не должны расходоваться.",
    );

    assert(
        getItemQuantity(
            character.inventory,
            "fried_eggs",
        ) === 0,
        "Без кухни готовое блюдо не должно появляться.",
    );

    console.log("Отказ без кухни: OK");
    console.log("Сохранение ингредиентов: OK");
    console.log("Отсутствие продвижения времени: OK");
}


function testCookingAtKitchen(): void {
    console.log("\n--- Приготовление на кухне ---");

    resetTestState();

    registerTestKitchen();

    let character = getPlayerCharacter();

    const inventory = addItem(
        character.inventory,
        "eggs",
        2,
    );

    updatePlayerCharacter({
        ...character,
        inventory,
    });

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    const initialCleanliness =
        getRoomCondition("test_kitchen")?.cleanliness;

    const initialCleanDishes =
        getRoomCondition("test_kitchen")?.cleanDishes;

    const initialDirtyDishes =
        getRoomCondition("test_kitchen")?.dirtyDishes;

    cook("fried_eggs");

    character = getPlayerCharacter();

    assert(
        getItemQuantity(character.inventory, "eggs") === 0,
        "Яйца должны быть израсходованы.",
    );

    assert(
        getItemQuantity(
            character.inventory,
            "fried_eggs",
        ) === 1,
        "В инвентаре должна появиться яичница.",
    );

    assert(
        getGameTimeState().clock.totalMinutes > initialTime,
        "Приготовление должно продвинуть время.",
    );

    assert(
        initialCleanliness !== undefined &&
        getRoomCondition("test_kitchen")?.cleanliness === initialCleanliness - 2,
        "После приготовления чистота кухни должна снизиться на 2 пункта.",
    );

    assert(
        initialCleanDishes !== undefined &&
        getRoomCondition("test_kitchen")?.cleanDishes === initialCleanDishes - 1,
        "После приготовления количество чистой посуды должно уменьшиться на одну единицу.",
    );

    assert(
        initialDirtyDishes !== undefined &&
        getRoomCondition("test_kitchen")?.dirtyDishes === initialDirtyDishes + 1,
        "После приготовления должна появиться одна единица грязной посуды.",
    );

    assert(
        character.currentActivity === "standing",
        "После готовки персонаж должен вернуться к стоянию.",
    );

    console.log("Приготовление на кухне: OK");
    console.log("Списание яиц: OK");
    console.log("Получение яичницы: OK");
    console.log("Продвижение времени: OK");
    console.log("Загрязнение кухни после готовки: OK");
    console.log("Использование одной чистой единицы посуды: OK");
    console.log("Появление грязной посуды после готовки: OK");
}


function testMissingIngredients(): void {
    console.log("\n--- Проверка нехватки ингредиентов ---");

    resetTestState();

    let character = getPlayerCharacter();

    const inventory = addItem(
        character.inventory,
        "bread",
        1,
    );

    updatePlayerCharacter({
        ...character,
        inventory,
    });

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    cook("cheese_sandwich");

    character = getPlayerCharacter();

    assert(
        getItemQuantity(character.inventory, "bread") === 1,
        "Хлеб не должен расходоваться при нехватке сыра.",
    );

    assert(
        getItemQuantity(
            character.inventory,
            "cheese_sandwich",
        ) === 0,
        "Блюдо не должно появляться при нехватке ингредиентов.",
    );

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "При нехватке ингредиентов время не должно продвигаться.",
    );

    console.log("Отказ при нехватке ингредиентов: OK");
    console.log("Сохранение исходного инвентаря: OK");
    console.log("Отсутствие продвижения времени: OK");
}


function testCookingWithoutCleanDishes(): void {
    console.log("\n--- Отказ при отсутствии чистой посуды ---");

    resetTestState();
    registerTestKitchen();

    const roomCondition = getRoomCondition("test_kitchen");

    if (!roomCondition) {
        throw new Error(
            "ТЕСТ НЕ ПРОЙДЕН: состояние тестовой кухни должно существовать.",
        );
    }

    changeRoomDirtyDishes(
        "test_kitchen",
        roomCondition.cleanDishes,
    );

    let character = getPlayerCharacter();

    const inventory = addItem(
        character.inventory,
        "eggs",
        2,
    );

    updatePlayerCharacter({
        ...character,
        inventory,
    });

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    cook("fried_eggs");

    character = getPlayerCharacter();

    assert(
        getRoomCondition("test_kitchen")?.cleanDishes === 0,
        "На кухне не должно остаться чистой посуды.",
    );

    assert(
        getItemQuantity(character.inventory, "eggs") === 2,
        "Без чистой посуды ингредиенты не должны расходоваться.",
    );

    assert(
        getItemQuantity(character.inventory, "fried_eggs") === 0,
        "Без чистой посуды блюдо не должно появляться.",
    );

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "Без чистой посуды игровое время не должно продвигаться.",
    );

    console.log("Отказ при отсутствии чистой посуды: OK");
    console.log("Сохранение ингредиентов и времени: OK");
}


function runCookingActionTests(): void {
    console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ ГОТОВКИ ===");

    testSimpleRecipeWithoutKitchen();
    testKitchenRequired();
    testCookingAtKitchen();
    testMissingIngredients();
    testCookingWithoutCleanDishes();

    console.log("\n=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}


runCookingActionTests();
