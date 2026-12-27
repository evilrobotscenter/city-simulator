
import {
    calculatePhysicalEfficiency,
} from "./fatigueCalculations";

import type {
    PhysicalActivity,
} from "./activityTypes";

/**
 * Чувствительность активности к снижению эффективности.
 *
 * 0 — не влияет.
 * 1 — влияние полное.
 */
const ACTIVITY_FATIGUE_SENSITIVITY: Record<
    PhysicalActivity,
    number
> = {
    standing: 0,
    walking: 0.35,
    running: 1,
    cycling: 0.6,
    resting: 0,
    sleeping: 0,
    training: 0,
    cleaning: 0.7,
    cooking: 0.2,
};

/**
 * Рассчитывает влияние накопленной физиологической усталости.
 *
 * При усталости 100 эффективность снижается максимум на 30%.
 */
function calculateAccumulatedFatigueEfficiency(
    physicalFatigue: number,
): number {
    if (
        !Number.isFinite(physicalFatigue) ||
        physicalFatigue < 0 ||
        physicalFatigue > 100
    ) {
        throw new Error(
            "Физиологическая усталость должна находиться от 0 до 100.",
        );
    }

    const fatiguePenalty =
        0.3 * Math.pow(physicalFatigue / 100, 2);

    return 1 - fatiguePenalty;
}

/**
 * Рассчитывает эффективность активности
 * с учётом обычной энергии и накопленной усталости.
 *
 * Оба фактора рассчитываются независимо,
 * но используют чувствительность выбранной активности.
 */
export function calculateActivityEfficiency(
    activity: PhysicalActivity,
    energy: number,
    physicalFatigue: number = 0,
): number {
    const energyEfficiency =
        calculatePhysicalEfficiency(energy);

    const accumulatedFatigueEfficiency =
        calculateAccumulatedFatigueEfficiency(
            physicalFatigue,
        );

    const sensitivity =
        ACTIVITY_FATIGUE_SENSITIVITY[activity];

    const energyMultiplier =
        1 - (1 - energyEfficiency) * sensitivity;

    const fatigueMultiplier =
        1 - (1 - accumulatedFatigueEfficiency) * sensitivity;

    return energyMultiplier * fatigueMultiplier;
}
