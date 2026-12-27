
import {
    getAvailableSleepingPlaces,
} from "./sleepingPlaceState";

import {
    calculateSleepQuality,
} from "../character/sleepQuality";

import type {
    SleepingPlaceState,
} from "./types";

export function selectBestSleepingPlace(
    locationId: string,
): SleepingPlaceState | null {
    const availablePlaces =
        getAvailableSleepingPlaces(locationId);

    if (availablePlaces.length === 0) {
        return null;
    }

    const sortedPlaces = [...availablePlaces].sort(
        (a, b) => {
            const qualityA = calculateSleepQuality(
                a.type,
            ).recoveryMultiplier;

            const qualityB = calculateSleepQuality(
                b.type,
            ).recoveryMultiplier;

            return qualityB - qualityA;
        },
    );

    return sortedPlaces[0] ?? null;
}
