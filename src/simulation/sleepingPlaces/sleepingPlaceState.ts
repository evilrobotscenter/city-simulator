
import type {
    SleepingPlaceState,
} from "./types";

const sleepingPlaces: SleepingPlaceState[] = [];

export function registerSleepingPlace(
    place: SleepingPlaceState,
): void {
    const existing = sleepingPlaces.find(
        item => item.id === place.id,
    );

    if (existing) {
        throw new Error(
            `Спальное место с ID "${place.id}" уже существует.`,
        );
    }

    sleepingPlaces.push({ ...place });
}

export function getSleepingPlace(
    id: string,
): SleepingPlaceState | undefined {
    const place = sleepingPlaces.find(
        item => item.id === id,
    );

    return place ? { ...place } : undefined;
}

export function getSleepingPlacesByLocation(
    locationId: string,
): SleepingPlaceState[] {
    return sleepingPlaces
        .filter(place => place.locationId === locationId)
        .map(place => ({ ...place }));
}

export function getAvailableSleepingPlaces(
    locationId: string,
): SleepingPlaceState[] {
    return sleepingPlaces
        .filter(place =>
            place.locationId === locationId &&
            place.available &&
            place.occupiedByCharacterId === null
        )
        .map(place => ({ ...place }));
}

export function occupySleepingPlace(
    placeId: string,
    characterId: string,
): void {
    const place = sleepingPlaces.find(
        item => item.id === placeId,
    );

    if (!place) {
        throw new Error("Спальное место не найдено.");
    }

    if (!place.available || place.occupiedByCharacterId !== null) {
        throw new Error("Спальное место уже занято или недоступно.");
    }

    place.occupiedByCharacterId = characterId;
}

export function releaseSleepingPlace(
    placeId: string,
    characterId: string,
): void {
    const place = sleepingPlaces.find(
        item => item.id === placeId,
    );

    if (!place) {
        throw new Error("Спальное место не найдено.");
    }

    if (place.occupiedByCharacterId !== characterId) {
        throw new Error("Персонаж не занимает это спальное место.");
    }

    place.occupiedByCharacterId = null;
}

export function setSleepingPlaceAvailability(
    placeId: string,
    available: boolean,
): void {
    const place = sleepingPlaces.find(
        item => item.id === placeId,
    );

    if (!place) {
        throw new Error("Спальное место не найдено.");
    }

    if (!available && place.occupiedByCharacterId !== null) {
        throw new Error("Нельзя сделать недоступным занятое место.");
    }

    place.available = available;
}

export function clearSleepingPlaces(): void {
    sleepingPlaces.length = 0;
}
