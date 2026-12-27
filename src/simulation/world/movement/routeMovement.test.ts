
import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerLocationConnection,
    clearLocationConnections,
} from "../connections";

import {
    registerCharacterLocation,
    getCharacterLocation,
    clearCharacterLocations,
} from "./movementState";

import {
    moveCharacterAlongRoute,
} from "./routeMovement";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`Ошибка теста: ${message}`);
    }
}

function setup(): void {
    clearCharacterLocations();
    clearLocationConnections();
    clearLocations();

    const locations = [
        ["harbor", "Морской терминал", true],
        ["square", "Портовая площадь", true],
        ["promenade", "Набережная", true],
        ["park", "Парк", true],
        ["closed", "Закрытая территория", false],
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
    ] as const;

    for (const [fromLocationId, toLocationId, distanceMeters] of connections) {
        registerLocationConnection({
            fromLocationId,
            toLocationId,
            bidirectional: true,
            distanceMeters,
        });
    }

    registerCharacterLocation("player", "harbor");
}

function runTests(): void {
    console.log("=== ТЕСТЫ ПЕРЕМЕЩЕНИЯ ПО МАРШРУТУ ===");

    setup();

    // Первый переход.
    const firstMove = moveCharacterAlongRoute(
        "player",
        "promenade",
    );

    assert(
        firstMove.success,
        "Первый переход маршрута должен пройти успешно",
    );

    assert(
        getCharacterLocation("player")?.currentLocationId === "square",
        "Персонаж должен перейти только на следующую локацию",
    );

    console.log("Первый переход: OK");

    // Второй переход.
    const secondMove = moveCharacterAlongRoute(
        "player",
        "promenade",
    );

    assert(
        secondMove.success,
        "Второй переход маршрута должен пройти успешно",
    );

    assert(
        getCharacterLocation("player")?.currentLocationId === "promenade",
        "Персонаж должен достичь следующей локации",
    );

    console.log("Второй переход: OK");

    // Нельзя телепортироваться через несколько локаций.
    registerCharacterLocation("player2", "harbor");

    const oneStepMove = moveCharacterAlongRoute(
        "player2",
        "promenade",
    );

    assert(
        oneStepMove.success,
        "Перемещение по маршруту должно быть успешным",
    );

    assert(
        getCharacterLocation("player2")?.currentLocationId === "square",
        "За один вызов выполняется только один переход",
    );

    console.log("Отсутствие телепортации: OK");

    // Достижение конечной точки.
    const finalMove = moveCharacterAlongRoute(
        "player2",
        "promenade",
    );

    assert(
        finalMove.success,
        "Персонаж должен иметь возможность продолжить маршрут",
    );

    assert(
        getCharacterLocation("player2")?.currentLocationId === "promenade",
        "Персонаж должен достичь конечной точки",
    );

    console.log("Достижение конечной точки: OK");

    // Повторное перемещение в ту же локацию.
    const repeatedMove = moveCharacterAlongRoute(
        "player2",
        "promenade",
    );

    assert(
        !repeatedMove.success,
        "Нельзя повторно перемещаться в текущую локацию",
    );

    console.log("Запрет повторного перемещения: OK");

    // Отсутствие маршрута.
    const noRouteMove = moveCharacterAlongRoute(
        "player2",
        "closed",
    );

    assert(
        !noRouteMove.success,
        "Нельзя построить маршрут в закрытую локацию",
    );

    console.log("Обработка отсутствующего маршрута: OK");

    // Неизвестный персонаж.
    let unknownCharacterError = false;

    try {
        moveCharacterAlongRoute("unknown", "promenade");
    } catch {
        unknownCharacterError = true;
    }

    assert(
        unknownCharacterError,
        "Неизвестный персонаж должен вызвать ошибку",
    );

    console.log("Защита от неизвестного персонажа: OK");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
