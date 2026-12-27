
import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerLocationConnection,
    clearLocationConnections,
} from "../connections";

import {
    findLocationRoute,
} from "./routeFinder";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`Ошибка теста: ${message}`);
    }
}

function setup(): void {
    clearLocationConnections();
    clearLocations();

    const locations = [
        ["harbor", "Морской терминал", true],
        ["square", "Портовая площадь", true],
        ["promenade", "Набережная", true],
        ["park", "Парк", true],
        ["closed", "Закрытая территория", false],
        ["waiting_hall", "Зал ожидания", true],
    ] as const;

    for (const [id, name, accessible] of locations) {
        registerLocation({
            id,
            name,
            description: name,
            type: "facility",
            parentLocationId: null,
            accessible,
        });
    }

    const connections = [
        ["harbor", "square", 50],
        ["square", "promenade", 120],
        ["harbor", "park", 100],
        ["park", "promenade", 200],
        ["harbor", "closed", 150],
        ["harbor", "waiting_hall", 15],
    ] as const;

    for (const [fromLocationId, toLocationId, distanceMeters] of connections) {
        registerLocationConnection({
            fromLocationId,
            toLocationId,
            bidirectional: true,
            distanceMeters,
        });
    }
}

function runTests(): void {
    console.log("=== ТЕСТЫ СИСТЕМЫ МАРШРУТОВ ===");

    setup();

    // Маршрут между соседними локациями.
    const adjacentRoute = findLocationRoute(
        "harbor",
        "square",
    );

    assert(
        adjacentRoute.length === 2 &&
        adjacentRoute[0] === "harbor" &&
        adjacentRoute[1] === "square",
        "Поиск маршрута между соседними локациями",
    );

    console.log("Маршрут между соседними локациями: OK");

    // Маршрут через несколько локаций.
    const longRoute = findLocationRoute(
        "harbor",
        "promenade",
    );

    assert(
        longRoute.length === 3 &&
        longRoute[0] === "harbor" &&
        longRoute[1] === "square" &&
        longRoute[2] === "promenade",
        "Поиск маршрута через несколько локаций",
    );

    console.log("Маршрут через несколько локаций: OK");

    // Проверка кратчайшего маршрута по количеству переходов.
    assert(
        longRoute[1] === "square",
        "Должен выбираться маршрут с меньшим количеством переходов",
    );

    console.log("Поиск кратчайшего маршрута: OK");

    // Закрытая локация не должна использоваться как промежуточная.
    const routeWithoutClosed = findLocationRoute(
        "harbor",
        "promenade",
    );

    assert(
        !routeWithoutClosed.includes("closed"),
        "Закрытые локации исключаются из маршрута",
    );

    console.log("Исключение закрытых локаций: OK");

    // Маршрут в недоступную локацию.
    const closedRoute = findLocationRoute(
        "harbor",
        "closed",
    );

    assert(
        closedRoute.length === 0,
        "Нельзя построить маршрут в недоступную локацию",
    );

    console.log("Отсутствие маршрута: OK");

    // Маршрут в ту же локацию.
    const sameRoute = findLocationRoute(
        "harbor",
        "harbor",
    );

    assert(
        sameRoute.length === 1 &&
        sameRoute[0] === "harbor",
        "Маршрут в текущую локацию содержит только её ID",
    );

    console.log("Маршрут в саму себя: OK");

    // Неизвестные локации.
    const unknownStartRoute = findLocationRoute(
        "unknown",
        "harbor",
    );

    assert(
        unknownStartRoute.length === 0,
        "Неизвестная начальная локация",
    );

    const unknownEndRoute = findLocationRoute(
        "harbor",
        "unknown",
    );

    assert(
        unknownEndRoute.length === 0,
        "Неизвестная конечная локация",
    );

    console.log("Защита от неизвестных локаций: OK");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
