
import type {
    PhysicalActivity,
} from "./activityTypes";

import type {
    SleepSurface,
} from "./sleepQuality";

/**
 * Базовая скорость восстановления физиологической
 * усталости за один час обычного отдыха.
 */
const REST_RECOVERY_PER_HOUR = 2;

/**
 * Базовая скорость восстановления физиологической
 * усталости за один час полноценного сна.
 */
const SLEEP_RECOVERY_PER_HOUR = 6;

/**
 * Коэффициенты восстановления в зависимости
 * от поверхности для сна.
 */
const SLEEP_SURFACE_MULTIPLIERS: Record<
    SleepSurface,
    number
> = {
    bed: 1,
    sofa: 0.75,
    floor: 0.5,
};

/**
 * Рассчитывает восстановление физиологической усталости.
 */
export function calculatePhysicalFatigueRecovery(
    activity: PhysicalActivity,
    durationMinutes: number,
    sleepSurface: SleepSurface = "bed",
): number {
    if (
        !Number.isSafeInteger(durationMinutes) ||
        durationMinutes < 0
    ) {
        throw new Error(
            "Продолжительность восстановления должна быть целым неотрицательным числом минут.",
        );
    }

    if (activity === "resting") {
        return Math.round(
            REST_RECOVERY_PER_HOUR *
            (durationMinutes / 60) *
            100,
        ) / 100;
    }

    if (activity === "sleeping") {
        const multiplier =
            SLEEP_SURFACE_MULTIPLIERS[sleepSurface];

        if (multiplier === undefined) {
            throw new Error(
                "Неизвестная поверхность для сна.",
            );
        }

        return Math.round(
            SLEEP_RECOVERY_PER_HOUR *
            multiplier *
            (durationMinutes / 60) *
            100,
        ) / 100;
    }

    return 0;
}
