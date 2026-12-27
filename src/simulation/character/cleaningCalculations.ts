
import {
    calculateActivityEfficiency,
} from "./activityEfficiency";

/**
 * Рассчитывает фактическую продолжительность уборки.
 *
 * baseDurationMinutes — базовое время работы без усталости.
 * energy — обычный запас энергии персонажа (0–100).
 * physicalFatigue — накопленная физиологическая усталость (0–100).
 *
 * Чем ниже эффективность, тем больше времени занимает уборка.
 */
export function calculateCleaningDuration(
    baseDurationMinutes: number,
    energy: number,
    physicalFatigue: number,
): number {
    if (
        !Number.isSafeInteger(baseDurationMinutes) ||
        baseDurationMinutes <= 0
    ) {
        throw new Error(
            "Базовая продолжительность уборки должна быть положительным целым числом минут.",
        );
    }

    const efficiency = calculateActivityEfficiency(
        "cleaning",
        energy,
        physicalFatigue,
    );

    return Math.ceil(
        baseDurationMinutes / efficiency,
    );
}
