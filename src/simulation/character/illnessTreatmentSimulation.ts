
import type {
    HealthState,
    IllnessState,
} from "./healthTypes";

import type {
    InventoryState,
} from "../inventory/types";

import {
    getItemDefinition,
} from "../inventory/catalog";

import {
    removeItem,
} from "../inventory/inventoryOperations";

import {
    calculateHealthStatus,
} from "./healthStatusCalculations";

export interface IllnessTreatmentResult {
    health: HealthState;
    inventory: InventoryState;
    message: string;
}

export function treatIllness(
    health: HealthState,
    inventory: InventoryState,
    illnessId: string,
    itemId: string,
): IllnessTreatmentResult {
    const illness = health.illnesses.find(
        (item) => item.id === illnessId,
    );

    if (!illness) {
        throw new Error("Заболевание не найдено.");
    }

    const definition = getItemDefinition(itemId);

    if (
        !definition ||
        definition.category !== "medicine" ||
        !definition.medical
    ) {
        throw new Error(
            "Предмет не является медицинским средством.",
        );
    }

    if (!definition.medical.treatsInfection) {
        throw new Error(
            "Это средство не предназначено для лечения инфекций.",
        );
    }

    const hasItem = inventory.items.some(
        (item) => item.itemId === itemId && item.quantity > 0,
    );

    if (!hasItem) {
        throw new Error(
            "Медицинского предмета нет в инвентаре.",
        );
    }

    const medical = definition.medical;

    const recoveryBonus = medical.recoveryBonus ?? 5;

    const updatedIllness: IllnessState = {
        ...illness,
        recoveryProgress: Math.min(
            100,
            illness.recoveryProgress + recoveryBonus,
        ),
        requiresTreatment: false,
    };

    const illnesses = updatedIllness.recoveryProgress >= 100
        ? health.illnesses.filter(
            (item) => item.id !== illnessId,
        )
        : health.illnesses.map(
            (item) => item.id === illnessId
                ? updatedIllness
                : item,
        );

    const updatedHealth: HealthState = {
        ...health,
        illnesses,
    };

    const finalHealth: HealthState = {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };

    const updatedInventory = removeItem(
        inventory,
        itemId,
        1,
    );

    return {
        health: finalHealth,
        inventory: updatedInventory,
        message: `Использовано: ${definition.name}.`,
    };
}
