import {
    calculateActivityEfficiency,
} from "./activityEfficiency";

/**
 * Рассчитывает фактическую продолжительность готовки.
 *
 * Низкая энергия и физиологическая усталость
 * немного замедляют приготовление.
 */
export function calculateCookingDuration(
    baseDurationMinutes: number,
    energy: number,
    physicalFatigue: number,
): number {
    if (
        !Number.isSafeInteger(baseDurationMinutes) ||
        baseDurationMinutes <= 0
    ) {
        throw new Error(
            "Базовая продолжительность готовки должна быть положительным целым числом.",
        );
    }

    const efficiency = calculateActivityEfficiency(
        "cooking",
        energy,
        physicalFatigue,
    );

    return Math.ceil(baseDurationMinutes / efficiency);
}