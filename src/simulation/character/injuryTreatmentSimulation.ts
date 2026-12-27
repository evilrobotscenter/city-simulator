
import type {
    HealthState,
    InjuryState,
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

export interface InjuryTreatmentResult {
    health: HealthState;
    inventory: InventoryState;
    message: string;
}

export function treatInjury(
    health: HealthState,
    inventory: InventoryState,
    injuryId: string,
    itemId: string,
): InjuryTreatmentResult {
    const injury = health.injuries.find(
        (item) => item.id === injuryId,
    );

    if (!injury) {
        throw new Error("Травма не найдена.");
    }

    const definition = getItemDefinition(itemId);

    if (
        !definition ||
        definition.category !== "medicine" ||
        !definition.medical
    ) {
        throw new Error("Предмет не является медицинским средством.");
    }

    const hasItem = inventory.items.some(
        (item) => item.itemId === itemId && item.quantity > 0,
    );

    if (!hasItem) {
        throw new Error("Медицинского предмета нет в инвентаре.");
    }

    const medical = definition.medical;

    const updatedInjury: InjuryState = {
        ...injury,
        bleeding: medical.stopsBleeding
            ? false
            : injury.bleeding,
        pain: medical.painReduction
            ? Math.max(0, injury.pain - medical.painReduction)
            : injury.pain,
        recoveryProgress: medical.recoveryBonus
            ? Math.min(
                100,
                injury.recoveryProgress + medical.recoveryBonus,
            )
            : injury.recoveryProgress,
        requiresTreatment: medical.treatsInfection
            ? false
            : injury.requiresTreatment,
    };

    const injuries = updatedInjury.recoveryProgress >= 100
        ? health.injuries.filter(
            (item) => item.id !== injuryId,
        )
        : health.injuries.map(
            (item) => item.id === injuryId
                ? updatedInjury
                : item,
        );

    const updatedHealth: HealthState = {
        ...health,
        injuries,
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
