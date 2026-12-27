
import {
    hasItem,
} from "../inventory/inventoryOperations";

import type {
    InventoryState,
} from "../inventory/types";

import type {
    RecipeDefinition,
} from "./recipeTypes";

export interface RecipeAvailability {
    available: boolean;
    missingIngredients: {
        itemId: string;
        required: number;
        available: number;
    }[];
    requiresKitchen: boolean;
    missingKitchen: boolean;
}

/**
 * Проверяет, можно ли приготовить блюдо.
 *
 * Проверка не изменяет инвентарь и не списывает ингредиенты.
 * Наличие кухни передаётся отдельно, чтобы не связывать
 * каталог рецептов с системой перемещения персонажей.
 */
export function checkRecipeAvailability(
    recipe: RecipeDefinition,
    inventory: InventoryState,
    isAtKitchen: boolean,
): RecipeAvailability {
    const missingIngredients = recipe.ingredients
        .filter((ingredient) => {
            return !hasItem(
                inventory,
                ingredient.itemId,
                ingredient.quantity,
            );
        })
        .map((ingredient) => {
            const available = inventory.items
                .filter((item) => item.itemId === ingredient.itemId)
                .reduce((total, item) => total + item.quantity, 0);

            return {
                itemId: ingredient.itemId,
                required: ingredient.quantity,
                available,
            };
        });

    const missingKitchen =
        recipe.requiresKitchen && !isAtKitchen;

    return {
        available:
            missingIngredients.length === 0 &&
            !missingKitchen,
        missingIngredients,
        requiresKitchen: recipe.requiresKitchen,
        missingKitchen,
    };
}
