
import {
    addItem,
    getItemQuantity,
} from "../inventory";

import {
    getRecipe,
} from "./recipeCatalog";

import {
    cookRecipe,
} from "./cookingOperations";

import type {
    InventoryState,
} from "../inventory";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

function createInventory(): InventoryState {
    return {
        characterId: "player",
        items: [],
        containers: [],
    };
}

function testSuccessfulCooking(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "bread", 1);
    inventory = addItem(inventory, "cheese", 1);

    const result = cookRecipe(
        inventory,
        getRecipe("cheese_sandwich")!,
        false,
    );

    assert(
        getItemQuantity(result, "bread") === 0,
        "Хлеб должен быть израсходован.",
    );

    assert(
        getItemQuantity(result, "cheese") === 0,
        "Сыр должен быть израсходован.",
    );

    assert(
        getItemQuantity(result, "cheese_sandwich") === 1,
        "Готовый бутерброд должен появиться в инвентаре.",
    );

    console.log("Приготовление простого блюда: OK");
}

function testKitchenRequired(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "eggs", 2);

    let failed = false;

    try {
        cookRecipe(
            inventory,
            getRecipe("fried_eggs")!,
            false,
        );
    } catch {
        failed = true;
    }

    assert(failed, "Приготовление без обязательной кухни должно завершиться ошибкой.");

    assert(
        getItemQuantity(inventory, "eggs") === 2,
        "Ингредиенты не должны списываться при ошибке.",
    );

    console.log("Проверка обязательности кухни: OK");
}

function testCookingAtKitchen(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "eggs", 2);

    const result = cookRecipe(
        inventory,
        getRecipe("fried_eggs")!,
        true,
    );

    assert(
        getItemQuantity(result, "eggs") === 0,
        "Яйца должны быть израсходованы.",
    );

    assert(
        getItemQuantity(result, "fried_eggs") === 1,
        "Яичница должна появиться в инвентаре.",
    );

    console.log("Приготовление на кухне: OK");
}

function testOriginalInventoryUnchanged(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "bread", 1);
    inventory = addItem(inventory, "cheese", 1);

    const originalBread = getItemQuantity(inventory, "bread");
    const originalCheese = getItemQuantity(inventory, "cheese");

    cookRecipe(
        inventory,
        getRecipe("cheese_sandwich")!,
        false,
    );

    assert(
        getItemQuantity(inventory, "bread") === originalBread,
        "Исходное количество хлеба не должно измениться.",
    );

    assert(
        getItemQuantity(inventory, "cheese") === originalCheese,
        "Исходное количество сыра не должно измениться.",
    );

    assert(
        getItemQuantity(inventory, "cheese_sandwich") === 0,
        "Готовое блюдо не должно появиться в исходном инвентаре.",
    );

    console.log("Сохранение исходного инвентаря: OK");
}

function testMissingIngredients(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "bread", 1);

    let failed = false;

    try {
        cookRecipe(
            inventory,
            getRecipe("cheese_sandwich")!,
            false,
        );
    } catch {
        failed = true;
    }

    assert(failed, "При отсутствии ингредиентов должно возникнуть исключение.");

    assert(
        getItemQuantity(inventory, "bread") === 1,
        "Хлеб не должен списываться при неудачном приготовлении.",
    );

    console.log("Защита от отсутствующих ингредиентов: OK");
}

function runTests(): void {
    console.log("=== ТЕСТЫ ПРИГОТОВЛЕНИЯ ===");

    testSuccessfulCooking();
    testKitchenRequired();
    testCookingAtKitchen();
    testOriginalInventoryUnchanged();
    testMissingIngredients();

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
