import {
    calculateActivityEfficiency,
} from "./activityEfficiency";

/** Базовое время мытья одной единицы грязной посуды. */
export const DISHWASHING_MINUTES_PER_UNIT = 2;

/**
 * Рассчитывает время мытья всей грязной посуды.
 * Количество посуды задаёт базовое время, энергия и усталость
 * влияют на фактическую скорость работы.
 */
export function calculateDishwashingDuration(
    dirtyDishes: number,
    energy: number,
    physicalFatigue: number,
): number {
    if (
        !Number.isSafeInteger(dirtyDishes) ||
        dirtyDishes < 0
    ) {
        throw new Error(
            "Количество грязной посуды должно быть неотрицательным целым числом.",
        );
    }

    if (dirtyDishes === 0) {
        return 0;
    }

    const baseDurationMinutes =
        dirtyDishes * DISHWASHING_MINUTES_PER_UNIT;

    const efficiency = calculateActivityEfficiency(
        "cleaning",
        energy,
        physicalFatigue,
    );

    return Math.ceil(baseDurationMinutes / efficiency);
}
