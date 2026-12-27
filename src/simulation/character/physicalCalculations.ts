import type {
    PhysicalAttributes,
    CarryingCapacity,
} from "./physicalTypes";

export function calculateCarryingCapacity(
    physical: PhysicalAttributes,
    equipmentBonus: number = 0,
): CarryingCapacity {
    const baseCapacity = 10;

    const strengthBonus = physical.strength * 0.3;

    const maximumCapacity =
        baseCapacity + strengthBonus + equipmentBonus;

    const comfortableCapacity = maximumCapacity * 0.7;

    return {
        baseCapacity,
        strengthBonus,
        equipmentBonus,
        maximumCapacity: Math.round(maximumCapacity * 10) / 10,
        comfortableCapacity: Math.round(comfortableCapacity * 10) / 10,
    };
}