
import type {
    RecipeDefinition,
} from "./recipeTypes";

/**
 * Каталог доступных рецептов.
 *
 * Рецепты с requiresKitchen = false можно готовить
 * непосредственно из инвентаря.
 */
const recipes: RecipeDefinition[] = [
    {
        id: "cheese_sandwich",
        name: "Бутерброд с сыром",
        description: "Простой бутерброд с ломтиком сыра.",
        ingredients: [
            {
                itemId: "bread",
                quantity: 1,
            },
            {
                itemId: "cheese",
                quantity: 1,
            },
        ],
        resultItemId: "cheese_sandwich",
        resultQuantity: 1,
        requiresKitchen: false,
        durationMinutes: 5,
    },
    {
        id: "ham_sandwich",
        name: "Бутерброд с ветчиной",
        description: "Сытный бутерброд с ветчиной.",
        ingredients: [
            {
                itemId: "bread",
                quantity: 1,
            },
            {
                itemId: "ham",
                quantity: 1,
            },
        ],
        resultItemId: "ham_sandwich",
        resultQuantity: 1,
        requiresKitchen: false,
        durationMinutes: 5,
    },
    {
        id: "fried_eggs",
        name: "Жареные яйца",
        description: "Порция яичницы из двух яиц.",
        ingredients: [
            {
                itemId: "eggs",
                quantity: 2,
            },
        ],
        resultItemId: "fried_eggs",
        resultQuantity: 1,
        requiresKitchen: true,
        durationMinutes: 10,
    },
];

/**
 * Возвращает рецепт по идентификатору.
 */
export function getRecipe(
    recipeId: string,
): RecipeDefinition | undefined {
    return recipes.find((recipe) => recipe.id === recipeId);
}

/**
 * Возвращает все доступные рецепты.
 */
export function getAllRecipes(): readonly RecipeDefinition[] {
    return recipes;
}
