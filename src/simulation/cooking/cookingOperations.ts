
import {
    addItem,
    removeItem,
    getItemDefinition,
} from "../inventory";

import type {
    InventoryState,
} from "../inventory";

import {
    checkRecipeAvailability,
} from "./recipeAvailability";

import type {
    RecipeDefinition,
} from "./recipeTypes";

/**
 * Приготавливает блюдо по рецепту.
 *
 * Проверяет доступность рецепта до любых операций.
 * Возвращает новый инвентарь, не изменяя исходный.
 */
export function cookRecipe(
    inventory: InventoryState,
    recipe: RecipeDefinition,
    isAtKitchen: boolean,
): InventoryState {
    const availability = checkRecipeAvailability(
        recipe,
        inventory,
        isAtKitchen,
    );

    if (!availability.available) {
        throw new Error(
            "Невозможно приготовить блюдо: отсутствуют необходимые ингредиенты или кухня.",
        );
    }

    if (
        !Number.isInteger(recipe.resultQuantity) ||
        recipe.resultQuantity <= 0
    ) {
        throw new Error(
            "Количество готового блюда должно быть положительным целым числом.",
        );
    }

    const resultDefinition = getItemDefinition(recipe.resultItemId);

    if (!resultDefinition || resultDefinition.category !== "food") {
        throw new Error(
            `Результат рецепта "${recipe.resultItemId}" отсутствует в каталоге или не является едой.`,
        );
    }

    let updatedInventory = inventory;

    for (const ingredient of recipe.ingredients) {
        updatedInventory = removeItem(
            updatedInventory,
            ingredient.itemId,
            ingredient.quantity,
        );
    }

    updatedInventory = addItem(
        updatedInventory,
        recipe.resultItemId,
        recipe.resultQuantity,
    );

    return updatedInventory;
}
