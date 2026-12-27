import {
    calculateActivityEfficiency,
} from "./activityEfficiency";

import type {
    PhysicalActivity,
} from "./activityTypes";

/**
 * Рассчитывает фактическую продолжительность
 * выполнения активности с учётом усталости.
 *
 * При сниженной эффективности действие занимает больше времени.
 */
export function calculateActivityDuration(
    activity: PhysicalActivity,
    baseDurationMinutes: number,
    energy: number,
): number {
    if (
        !Number.isFinite(baseDurationMinutes) ||
        baseDurationMinutes < 0
    ) {
        throw new Error(
            "Продолжительность должна быть неотрицательным числом.",
        );
    }

    const efficiency = calculateActivityEfficiency(
        activity,
        energy,
    );

    if (baseDurationMinutes === 0) {
        return 0;
    }

    return Math.ceil(
        baseDurationMinutes / efficiency,
    );
}