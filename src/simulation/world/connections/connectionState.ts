import {
    getLocation,
} from "../locations";

import type {
    LocationConnection,
} from "./types";

const locationConnections: LocationConnection[] = [];

/**
 * Регистрирует связь между двумя локациями.
 */
export function registerLocationConnection(
    connection: LocationConnection,
): void {
    const {
        fromLocationId,
        toLocationId,
        distanceMeters,
    } = connection;

    if (!fromLocationId.trim() || !toLocationId.trim()) {
        throw new Error("ID локаций не могут быть пустыми.");
    }

    if (fromLocationId === toLocationId) {
        throw new Error("Нельзя связать локацию саму с собой.");
    }

    if (!Number.isFinite(distanceMeters) || distanceMeters <= 0) {
        throw new Error(
            "Расстояние между локациями должно быть положительным числом.",
        );
    }

    if (!getLocation(fromLocationId)) {
        throw new Error(
            `Исходная локация "${fromLocationId}" не найдена.`,
        );
    }

    if (!getLocation(toLocationId)) {
        throw new Error(
            `Локация назначения "${toLocationId}" не найдена.`,
        );
    }

    const duplicate = locationConnections.some(item => {
        if (
            item.fromLocationId === fromLocationId &&
            item.toLocationId === toLocationId
        ) {
            return true;
        }

        return (
            item.bidirectional &&
            item.fromLocationId === toLocationId &&
            item.toLocationId === fromLocationId
        );
    });

    if (duplicate) {
        throw new Error("Такая связь между локациями уже существует.");
    }

    locationConnections.push({ ...connection });
}

/**
 * Возвращает доступные направления перехода из локации.
 */
export function getConnectedLocationIds(
    locationId: string,
): string[] {
    const result = new Set<string>();

    for (const connection of locationConnections) {
        if (connection.fromLocationId === locationId) {
            result.add(connection.toLocationId);
        }

        if (
            connection.bidirectional &&
            connection.toLocationId === locationId
        ) {
            result.add(connection.fromLocationId);
        }
    }

    return [...result];
}

/**
 * Проверяет наличие перехода между двумя локациями.
 */
export function areLocationsConnected(
    fromLocationId: string,
    toLocationId: string,
): boolean {
    return getConnectedLocationIds(fromLocationId)
        .includes(toLocationId);
}

/**
 * Возвращает расстояние между двумя связанными локациями.
 */
export function getLocationConnectionDistance(
    fromLocationId: string,
    toLocationId: string,
): number | undefined {
    const connection = locationConnections.find(item => {
        return (
            item.fromLocationId === fromLocationId &&
            item.toLocationId === toLocationId
        ) || (
            item.bidirectional &&
            item.fromLocationId === toLocationId &&
            item.toLocationId === fromLocationId
        );
    });

    return connection?.distanceMeters;
}

/**
 * Удаляет все связи между локациями.
 */
export function clearLocationConnections(): void {
    locationConnections.length = 0;
}