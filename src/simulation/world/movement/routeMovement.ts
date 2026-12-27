
import {
    getCharacterLocation,
    moveCharacter,
} from "./movementState";

import {
    findLocationRoute,
} from "../routes";

import type {
    MovementResult,
} from "./types";

/**
 * Перемещает персонажа на следующий участок
 * кратчайшего маршрута к указанной локации.
 *
 * За один вызов выполняется только один переход.
 */
export function moveCharacterAlongRoute(
    characterId: string,
    destinationLocationId: string,
): MovementResult {
    const characterLocation = getCharacterLocation(characterId);

    if (!characterLocation) {
        throw new Error("Положение персонажа не зарегистрировано.");
    }

    const currentLocationId =
        characterLocation.currentLocationId;

    const route = findLocationRoute(
        currentLocationId,
        destinationLocationId,
    );

    if (route.length === 0) {
        return {
            success: false,
            message: "Маршрут до указанной локации не найден.",
            fromLocationId: currentLocationId,
            toLocationId: destinationLocationId,
        };
    }

    if (route.length === 1) {
        return {
            success: false,
            message: "Персонаж уже находится в этой локации.",
            fromLocationId: currentLocationId,
            toLocationId: destinationLocationId,
        };
    }

    const nextLocationId = route[1];

    return moveCharacter(
        characterId,
        nextLocationId,
    );
}
