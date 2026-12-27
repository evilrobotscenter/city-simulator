import {
    getInventoryTotalWeight,
} from "../inventory";

import type {
    InventoryState,
} from "../inventory";

import {
    calculateCarryingCapacity,
} from "./physicalCalculations";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

export type LoadLevel =
    | "light"
    | "normal"
    | "heavy"
    | "overloaded";

export interface CharacterLoad {
    currentWeight: number;
    maximumCapacity: number;
    comfortableCapacity: number;
    freeCapacity: number;
    loadPercentage: number;
    level: LoadLevel;
}

export function calculateCharacterLoad(
    inventory: InventoryState,
    physical: PhysicalAttributes,
    equipmentBonus: number = 0,
): CharacterLoad {
    const currentWeight = getInventoryTotalWeight(inventory);

    const capacity = calculateCarryingCapacity(
        physical,
        equipmentBonus,
    );

    const loadPercentage = Math.round(
        currentWeight / capacity.maximumCapacity * 100,
    );

    let level: LoadLevel;

    if (loadPercentage < 50) {
        level = "light";
    } else if (loadPercentage < 70) {
        level = "normal";
    } else if (loadPercentage <= 100) {
        level = "heavy";
    } else {
        level = "overloaded";
    }

    return {
        currentWeight,
        maximumCapacity: capacity.maximumCapacity,
        comfortableCapacity: capacity.comfortableCapacity,
        freeCapacity: Math.round(
            Math.max(0, capacity.maximumCapacity - currentWeight) * 100,
        ) / 100,
        loadPercentage,
        level,
    };
}