
import type {
    LocationDefinition,
} from "./types";

const locations: LocationDefinition[] = [];

export function registerLocation(
    location: LocationDefinition,
): void {
    if (!location.id.trim()) {
        throw new Error("У локации должен быть ID.");
    }

    if (!location.name.trim()) {
        throw new Error("У локации должно быть название.");
    }

    if (location.purpose !== undefined && location.type !== "room") {
        throw new Error(
            "Назначение помещения можно указывать только для локации типа room.",
        );
    }

    const existing = locations.find(
        item => item.id === location.id,
    );

    if (existing) {
        throw new Error(
            `Локация с ID "${location.id}" уже существует.`,
        );
    }

    if (location.parentLocationId !== null) {
        const parentExists = locations.some(
            item => item.id === location.parentLocationId,
        );

        if (!parentExists) {
            throw new Error("Родительская локация не найдена.");
        }
    }

    locations.push({ ...location });
}

export function getLocation(
    id: string,
): LocationDefinition | undefined {
    const location = locations.find(
        item => item.id === id,
    );

    return location ? { ...location } : undefined;
}

export function getAllLocations(): LocationDefinition[] {
    return locations.map(location => ({ ...location }));
}

export function getChildLocations(
    parentLocationId: string,
): LocationDefinition[] {
    return locations
        .filter(
            location =>
                location.parentLocationId === parentLocationId,
        )
        .map(location => ({ ...location }));
}

export function setLocationAccessibility(
    id: string,
    accessible: boolean,
): void {
    const location = locations.find(
        item => item.id === id,
    );

    if (!location) {
        throw new Error("Локация не найдена.");
    }

    location.accessible = accessible;
}

export function clearLocations(): void {
    locations.length = 0;
}
