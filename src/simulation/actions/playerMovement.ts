
import {
    moveCharacterAlongRoute,
    calculateMovementTime,
    DEFAULT_MOVEMENT_MODE,
} from "../world/movement";

import type {
    MovementMode,
    MovementResult,
} from "../world/movement";

import {
    getPlayerCharacter,
    updatePlayerCharacter,
    setCharacterActivity,
    calculateActivityEfficiency,
} from "../character";

import type {
    PhysicalActivity,
} from "../character";

import {
    advancePlayerTimeBy,
} from "./playerTime";

const MOVEMENT_ACTIVITIES: Record<
    MovementMode,
    PhysicalActivity
> = {
    walking: "walking",
    running: "running",
    bicycle: "cycling",
};

export function movePlayerAlongRoute(
    destinationLocationId: string,
    movementMode: MovementMode = DEFAULT_MOVEMENT_MODE,
): MovementResult {
    const character = getPlayerCharacter();

    const result = moveCharacterAlongRoute(
        "player",
        destinationLocationId,
    );

    if (!result.success) {
        return result;
    }

    if (result.distanceMeters === undefined) {
        throw new Error(
            "Не удалось определить расстояние перемещения.",
        );
    }

    const activity = MOVEMENT_ACTIVITIES[movementMode];

    const efficiency = calculateActivityEfficiency(
        activity,
        character.needs.needs.energy,
        character.physicalFatigue,
    );

    const durationMinutes = calculateMovementTime(
        result.distanceMeters,
        movementMode,
        efficiency,
    );

    const standingCharacter =
        character.currentActivity === "standing"
            ? character
            : setCharacterActivity(character, "standing");

    const movingCharacter = setCharacterActivity(
        standingCharacter,
        activity,
    );

    updatePlayerCharacter(movingCharacter);

    try {
        advancePlayerTimeBy(durationMinutes);
    } finally {
        const currentCharacter = getPlayerCharacter();

        if (currentCharacter.currentActivity !== "standing") {
            updatePlayerCharacter(
                setCharacterActivity(currentCharacter, "standing"),
            );
        }
    }

    return {
        ...result,
        durationMinutes,
    };
}
