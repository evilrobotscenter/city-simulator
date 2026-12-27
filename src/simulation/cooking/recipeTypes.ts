/**
 * Один ингредиент рецепта.
 */
export interface RecipeIngredient {
    itemId: string;
    quantity: number;
}

/**
 * Описание рецепта приготовления.
 */
export interface RecipeDefinition {
    id: string;
    name: string;
    description: string;

    /**
     * Список необходимых ингредиентов.
     */
    ingredients: RecipeIngredient[];

    /**
     * Предмет, который получится после приготовления.
     */
    resultItemId: string;

    /**
     * Количество получаемых предметов.
     */
    resultQuantity: number;

    /**
     * Нужно ли находиться на кухне.
     * false — блюдо можно приготовить прямо из инвентаря.
     */
    requiresKitchen: boolean;

    /**
     * Базовое время приготовления в минутах.
     */
    durationMinutes: number;
}