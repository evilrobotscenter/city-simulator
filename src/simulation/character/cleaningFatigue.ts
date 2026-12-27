
import type {
    PhysicalAttributes,
} from "./physicalTypes";

/**
 * Рассчитывает сопротивляемость физической усталости.
 *
 * Выносливость и физическая форма помогают
 * переносить продолжительную бытовую нагрузку.
 */
export function calculateCleaningFatigueResistance(
    physical: PhysicalAttributes,
): number {
    if (
        !Number.isFinite(physical.endurance) ||
        physical.endurance < 0 ||
        physical.endurance > 100 ||
        !Number.isFinite(physical.fitness) ||
        physical.fitness < 0 ||
        physical.fitness > 100
    ) {
        throw new Error(
            "Физические характеристики должны находиться в диапазоне от 0 до 100.",
        );
    }

    const averageResistance =
        (physical.endurance + physical.fitness) / 2;

    return 1 - averageResistance * 0.003;
}

/**
 * Рассчитывает физиологическую усталость
 * от выполнения уборки.
 *
 * durationMinutes — фактическое время уборки.
 * physical — физические характеристики персонажа.
 * intensity — интенсивность работы от 0.5 до 1.5.
 */
export function calculateCleaningFatigue(
    durationMinutes: number,
    physical: PhysicalAttributes,
    intensity: number = 1,
): number {
    if (
        !Number.isSafeInteger(durationMinutes) ||
        durationMinutes <= 0
    ) {
        throw new Error(
            "Продолжительность уборки должна быть положительным целым числом минут.",
        );
    }

    if (
        !Number.isFinite(intensity) ||
        intensity < 0.5 ||
        intensity > 1.5
    ) {
        throw new Error(
            "Интенсивность уборки должна находиться в диапазоне от 0.5 до 1.5.",
        );
    }

    const resistance =
        calculateCleaningFatigueResistance(physical);

    const BASE_FATIGUE_PER_HOUR = 5;

    const fatigue =
        (durationMinutes / 60) *
        BASE_FATIGUE_PER_HOUR *
        intensity *
        resistance;

    return Math.round(fatigue * 100) / 100;
}
