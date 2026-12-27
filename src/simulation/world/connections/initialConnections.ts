import {
    registerLocationConnection,
} from "./connectionState";

/**
 * Создаёт начальные переходы между локациями портового района.
 *
 * Расстояния указаны в метрах.
 */
export function initializeLocationConnections(): void {
    const connections = [
        {
            fromLocationId: "harbor",
            toLocationId: "harbor_waiting_hall",
            distanceMeters: 15,
        },
        {
            fromLocationId: "harbor",
            toLocationId: "harbor_ticket_office",
            distanceMeters: 10,
        },
        {
            fromLocationId: "harbor",
            toLocationId: "harbor_docks",
            distanceMeters: 80,
        },
        {
            fromLocationId: "harbor",
            toLocationId: "harbor_square",
            distanceMeters: 50,
        },
        {
            fromLocationId: "harbor_square",
            toLocationId: "harbor_promenade",
            distanceMeters: 120,
        },
    ] as const;

    for (const connection of connections) {
        registerLocationConnection({
            ...connection,
            bidirectional: true,
        });
    }
}