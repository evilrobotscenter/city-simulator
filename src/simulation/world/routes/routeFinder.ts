
import {
    getLocation,
} from "../locations";

import {
    getConnectedLocationIds,
} from "../connections";

/**
 * Находит кратчайший маршрут между двумя локациями.
 *
 * Возвращает массив ID локаций от начальной
 * до конечной включительно.
 *
 * Если маршрут отсутствует, возвращает пустой массив.
 */
export function findLocationRoute(
    startLocationId: string,
    destinationLocationId: string,
): string[] {
    const startLocation = getLocation(startLocationId);
    const destinationLocation = getLocation(destinationLocationId);

    if (!startLocation || !destinationLocation) {
        return [];
    }

    if (
        !startLocation.accessible ||
        !destinationLocation.accessible
    ) {
        return [];
    }

    if (startLocationId === destinationLocationId) {
        return [startLocationId];
    }

    const queue: string[] = [startLocationId];

    const visited = new Set<string>([startLocationId]);

    const previousLocations = new Map<string, string>();

    while (queue.length > 0) {
        const currentLocationId = queue.shift()!;

        const connectedLocationIds =
            getConnectedLocationIds(currentLocationId);

        for (const nextLocationId of connectedLocationIds) {
            if (visited.has(nextLocationId)) {
                continue;
            }

            const nextLocation = getLocation(nextLocationId);

            if (!nextLocation || !nextLocation.accessible) {
                continue;
            }

            visited.add(nextLocationId);

            previousLocations.set(
                nextLocationId,
                currentLocationId,
            );

            if (nextLocationId === destinationLocationId) {
                const route: string[] = [];
                let currentId = destinationLocationId;

                route.push(currentId);

                while (previousLocations.has(currentId)) {
                    currentId = previousLocations.get(currentId)!;
                    route.push(currentId);
                }

                return route.reverse();
            }

            queue.push(nextLocationId);
        }
    }

    return [];
}
