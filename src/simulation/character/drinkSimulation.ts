
import type {
    CharacterState,
} from "./characterState";

import {
    getLiquidDefinition,
} from "../liquids/catalog";

import {
    consumeLiquid,
} from "../liquids/containerOperations";

import {
    addCalories,
} from "./nutritionSimulation";

import {
    updateNeed,
} from "../needs";

export function drinkLiquid(
    character: CharacterState,
    containerId: string,
    volumeMl: number,
): CharacterState {
    if (
        !Number.isInteger(volumeMl) ||
        volumeMl <= 0
    ) {
        throw new Error(
            "Объём напитка должен быть положительным целым числом.",
        );
    }

    const container = character.inventory.containers.find(
        (item) => item.containerId === containerId,
    );

    if (!container) {
        throw new Error(
            "Ёмкость не найдена в инвентаре.",
        );
    }

    if (!container.liquidId) {
        throw new Error(
            "Ёмкость пуста.",
        );
    }

    const liquid = getLiquidDefinition(container.liquidId);

    if (!liquid) {
        throw new Error(
            "Неизвестный тип жидкости.",
        );
    }

    if (!liquid.drinkable) {
        throw new Error(
            `${liquid.name} нельзя употреблять.`,
        );
    }

    if (container.currentVolumeMl < volumeMl) {
        throw new Error(
            "В ёмкости недостаточно жидкости.",
        );
    }

    const updatedContainer = consumeLiquid(
        container,
        volumeMl,
    );

    const updatedContainers = character.inventory.containers.map(
        (item) =>
            item.containerId === containerId
                ? updatedContainer
                : item,
    );

    const updatedInventory = {
        ...character.inventory,
        containers: updatedContainers,
    };

    let updatedCharacter: CharacterState = {
        ...character,
        inventory: updatedInventory,
    };

    const thirstRestored =
        liquid.thirstRestore * volumeMl / 250;

    updatedCharacter = {
        ...updatedCharacter,
        needs: updateNeed(
            updatedCharacter.needs,
            "thirst",
            thirstRestored,
        ),
    };

    const calories =
        liquid.calories * volumeMl / 250;

    updatedCharacter = addCalories(
        updatedCharacter,
        calories,
    );

    return updatedCharacter;
}


export function findAvailableDrink(
    character: CharacterState,
    volumeMl: number = 250,
): string | undefined {
    if (!Number.isInteger(volumeMl) || volumeMl <= 0) {
        throw new Error("Объём напитка должен быть положительным целым числом.");
    }

    for (const container of character.inventory.containers) {
        if (!container.liquidId) continue;
        if (container.currentVolumeMl < volumeMl) continue;

        const liquid = getLiquidDefinition(container.liquidId);

        if (liquid && liquid.drinkable) {
            return container.containerId;
        }
    }

    return undefined;
}
