
import {
    updateNeed,
} from "./needsState";

import type {
    NeedsProfile,
} from "./types";

import type {
    PhysicalActivity,
} from "../character/activityTypes";

export interface NeedsSimulationContext {
    activity: PhysicalActivity;
}

/**
 * Обновляет базовые потребности персонажа
 * за прошедшее время.
 *
 * Энергия здесь не изменяется:
 * её рассчитывает система физической активности.
 */
export function advanceNeeds(
    profile: NeedsProfile,
    currentMinute: number,
    _context: NeedsSimulationContext,
): NeedsProfile {
    if (
        !Number.isSafeInteger(currentMinute) ||
        currentMinute < profile.lastUpdatedMinute
    ) {
        throw new Error(
            "Некорректное время обновления потребностей.",
        );
    }

    const elapsedMinutes =
        currentMinute - profile.lastUpdatedMinute;

    if (elapsedMinutes === 0) {
        return profile;
    }

    const elapsedHours = elapsedMinutes / 60;

    let updatedProfile = updateNeed(
        profile,
        "hunger",
        -0.8 * elapsedHours,
    );

    updatedProfile = updateNeed(
        updatedProfile,
        "thirst",
        -1.2 * elapsedHours,
    );

    updatedProfile = updateNeed(
        updatedProfile,
        "hygiene",
        -0.15 * elapsedHours,
    );

    return {
        ...updatedProfile,
        lastUpdatedMinute: currentMinute,
    };
}
