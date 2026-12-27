
import {
    checkRecipeAvailability,
} from "./recipeAvailability";

import {
    getRecipe,
} from "./recipeCatalog";

import {
    addItem,
} from "../inventory/inventoryOperations";

import type {
    InventoryState,
} from "../inventory/types";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`Ошибка теста: ${message}`);
    }
}

function createInventory(): InventoryState {
    return {
        characterId: "player",
        items: [],
        containers: [],
    };
}

function testCheeseSandwichAvailable(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "bread", 1);
    inventory = addItem(inventory, "cheese", 1);

    const recipe = getRecipe("cheese_sandwich");

    assert(recipe !== undefined, "Рецепт бутерброда с сыром существует");

    const result = checkRecipeAvailability(
        recipe,
        inventory,
        false,
    );

    assert(result.available, "Бутерброд доступен без кухни");
    assert(
        result.missingIngredients.length === 0,
        "Все ингредиенты присутствуют",
    );
    assert(!result.missingKitchen, "Кухня не требуется");

    console.log("Простой рецепт без кухни: OK");
}

function testMissingIngredient(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "bread", 1);

    const recipe = getRecipe("cheese_sandwich");

    assert(recipe !== undefined, "Рецепт бутерброда существует");

    const result = checkRecipeAvailability(
        recipe,
        inventory,
        false,
    );

    assert(!result.available, "Рецепт недоступен без сыра");
    assert(
        result.missingIngredients.length === 1,
        "Обнаружен отсутствующий ингредиент",
    );
    assert(
        result.missingIngredients[0].itemId === "cheese",
        "Определён отсутствующий сыр",
    );

    console.log("Проверка отсутствующего ингредиента: OK");
}

function testFriedEggsRequireKitchen(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "eggs", 2);

    const recipe = getRecipe("fried_eggs");

    assert(recipe !== undefined, "Рецепт яичницы существует");

    const result = checkRecipeAvailability(
        recipe,
        inventory,
        false,
    );

    assert(!result.available, "Без кухни рецепт недоступен");
    assert(result.missingKitchen, "Обнаружено отсутствие кухни");
    assert(
        result.missingIngredients.length === 0,
        "Все яйца присутствуют",
    );

    console.log("Проверка требования кухни: OK");
}

function testFriedEggsAvailableAtKitchen(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "eggs", 2);

    const recipe = getRecipe("fried_eggs");

    assert(recipe !== undefined, "Рецепт яичницы существует");

    const result = checkRecipeAvailability(
        recipe,
        inventory,
        true,
    );

    assert(result.available, "Яичница доступна на кухне");

    console.log("Приготовление на кухне: OK");
}

function testInsufficientIngredientQuantity(): void {
    let inventory = createInventory();

    inventory = addItem(inventory, "eggs", 1);

    const recipe = getRecipe("fried_eggs");

    assert(recipe !== undefined, "Рецепт яичницы существует");

    const result = checkRecipeAvailability(
        recipe,
        inventory,
        true,
    );

    assert(!result.available, "Одного яйца недостаточно");
    assert(
        result.missingIngredients[0].required === 2,
        "Проверяется требуемое количество",
    );
    assert(
        result.missingIngredients[0].available === 1,
        "Проверяется фактическое количество",
    );

    console.log("Проверка количества ингредиентов: OK");
}

console.log("=== ТЕСТЫ ДОСТУПНОСТИ РЕЦЕПТОВ ===");

testCheeseSandwichAvailable();
testMissingIngredient();
testFriedEggsRequireKitchen();
testFriedEggsAvailableAtKitchen();
testInsufficientIngredientQuantity();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
