import {
    getLocation,
    RoomPurpose,
} from "../locations";

import {
    areLocationsConnected,
    getConnectedLocationIds,
    getLocationConnectionDistance,
} from "../connections";

import {
    calculateMovementTime,
} from "./movementTime";

import type {
    CharacterLocationState,
    MovementResult,
} from "./types";

const characterLocations: CharacterLocationState[] = [];

/**
 * Регистрирует начальное положение персонажа.
 */
export function registerCharacterLocation(
    characterId: string,
    locationId: string,
): void {
    if (!characterId.trim()) {
        throw new Error("ID персонажа не может быть пустым.");
    }

    const location = getLocation(locationId);

    if (!location) {
        throw new Error("Локация не найдена.");
    }

    if (!location.accessible) {
        throw new Error("Локация недоступна.");
    }

    const existing = characterLocations.find(
        item => item.characterId === characterId,
    );

    if (existing) {
        throw new Error("Положение персонажа уже зарегистрировано.");
    }

    characterLocations.push({
        characterId,
        currentLocationId: locationId,
    });
}

/**
 * Возвращает текущее положение персонажа.
 */
export function getCharacterLocation(
    characterId: string,
): CharacterLocationState | undefined {
    const state = characterLocations.find(
        item => item.characterId === characterId,
    );

    return state ? { ...state } : undefined;
}

/**
 * Проверяет, находится ли персонаж в помещении
 * с указанным назначением.
 */
export function isCharacterAtRoomPurpose(
    characterId: string,
    purpose: RoomPurpose,
): boolean {
    const characterLocation = getCharacterLocation(characterId);

    if (!characterLocation) {
        return false;
    }

    const location = getLocation(
        characterLocation.currentLocationId,
    );

    return (
        location !== undefined &&
        location.accessible &&
        location.type === "room" &&
        location.purpose === purpose
    );
}

/**
 * Возвращает доступные переходы для персонажа
 * из его текущей локации.
 */
export function getCharacterAvailableMoves(
    characterId: string,
) {
    const characterLocation = getCharacterLocation(characterId);

    if (!characterLocation) {
        return [];
    }

    const connectedLocationIds = getConnectedLocationIds(
        characterLocation.currentLocationId,
    );

    const availableLocations = [];

    for (const locationId of connectedLocationIds) {
        const location = getLocation(locationId);

        if (location && location.accessible) {
            availableLocations.push(location);
        }
    }

    return availableLocations;
}

/**
 * Перемещает персонажа в соседнюю локацию.
 */
export function moveCharacter(
    characterId: string,
    destinationLocationId: string,
): MovementResult {
    const state = characterLocations.find(
        item => item.characterId === characterId,
    );

    if (!state) {
        throw new Error("Положение персонажа не зарегистрировано.");
    }

    const destination = getLocation(destinationLocationId);

    if (!destination) {
        throw new Error("Локация назначения не найдена.");
    }

    if (!destination.accessible) {
        throw new Error("Локация назначения недоступна.");
    }

    const previousLocationId = state.currentLocationId;

    if (previousLocationId === destinationLocationId) {
        return {
            success: false,
            message: "Персонаж уже находится в этой локации.",
            fromLocationId: previousLocationId,
            toLocationId: destinationLocationId,
        };
    }

    if (
        !areLocationsConnected(
            previousLocationId,
            destinationLocationId,
        )
    ) {
        return {
            success: false,
            message: "Между этими локациями нет прямого перехода.",
            fromLocationId: previousLocationId,
            toLocationId: destinationLocationId,
        };
    }

    const distanceMeters = getLocationConnectionDistance(
        previousLocationId,
        destinationLocationId,
    );

    if (distanceMeters === undefined) {
        throw new Error(
            "Не удалось определить расстояние между локациями.",
        );
    }

    const durationMinutes = calculateMovementTime(
        distanceMeters,
    );

    state.currentLocationId = destinationLocationId;

    return {
        success: true,
        message: "Персонаж переместился.",
        fromLocationId: previousLocationId,
        toLocationId: destinationLocationId,
        distanceMeters,
        durationMinutes,
    };
}

/** Удаляет положение одного персонажа, если оно зарегистрировано. */
export function unregisterCharacterLocation(
    characterId: string,
): void {
    const index = characterLocations.findIndex(
        item => item.characterId === characterId,
    );

    if (index >= 0) {
        characterLocations.splice(index, 1);
    }
}


/**
 * Удаляет все зарегистрированные положения персонажей.
 */
export function clearCharacterLocations(): void {
    characterLocations.length = 0;
}