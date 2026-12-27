import type {
    CharacterState,
} from "./characterState";

import {
    getItemDefinition,
} from "../inventory/catalog";

import {
    removeItem,
} from "../inventory/inventoryOperations";

import {
    addCalories,
} from "./nutritionSimulation";

export function consumeFood(
    character: CharacterState,
    itemId: string,
    quantity: number = 1,
): CharacterState {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(
            "Количество еды должно быть положительным целым числом.",
        );
    }

    const definition = getItemDefinition(itemId);

    if (!definition) {
        throw new Error(
            `Предмет "${itemId}" не найден в каталоге.`,
        );
    }

    if (definition.category !== "food") {
        throw new Error(
            `"${definition.name}" не является едой.`,
        );
    }

    if (definition.calories === undefined) {
        throw new Error(
            `Для "${definition.name}" не указана калорийность.`,
        );
    }

    const totalCalories = definition.calories * quantity;

    const updatedInventory = removeItem(
        character.inventory,
        itemId,
        quantity,
    );

    const updatedCharacter = addCalories(
        character,
        totalCalories,
    );

    return {
        ...updatedCharacter,
        inventory: updatedInventory,
    };
}

export function findAvailableFood(
    character: CharacterState,
): string | undefined {
    for (const item of character.inventory.items) {
        if (item.quantity <= 0) {
            continue;
        }

        const definition = getItemDefinition(item.itemId);

        if (
            definition &&
            definition.category === "food" &&
            definition.calories !== undefined
        ) {
            return item.itemId;
        }
    }

    return undefined;
}