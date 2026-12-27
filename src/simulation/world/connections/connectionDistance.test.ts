import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerLocationConnection,
    getLocationConnectionDistance,
    clearLocationConnections,
} from "./connectionState";

function assertEqual(
    actual: number | undefined,
    expected: number | undefined,
    message: string,
): void {
    if (actual !== expected) {
        throw new Error(
            `${message}: ожидалось ${expected}, получено ${actual}`,
        );
    }

    console.log(`${message}: OK`);
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    if (!thrown) {
        throw new Error(`${message}: ошибка не возникла`);
    }

    console.log(`${message}: OK`);
}

clearLocationConnections();
clearLocations();

registerLocation({
    id: "location_a",
    name: "Локация А",
    description: "",
    type: "building",
    parentLocationId: null,
    accessible: true,
});

registerLocation({
    id: "location_b",
    name: "Локация Б",
    description: "",
    type: "building",
    parentLocationId: null,
    accessible: true,
});

registerLocation({
    id: "location_c",
    name: "Локация В",
    description: "",
    type: "building",
    parentLocationId: null,
    accessible: true,
});

console.log("=== ТЕСТЫ РАССТОЯНИЙ МЕЖДУ ЛОКАЦИЯМИ ===");

registerLocationConnection({
    fromLocationId: "location_a",
    toLocationId: "location_b",
    bidirectional: true,
    distanceMeters: 250,
});

assertEqual(
    getLocationConnectionDistance("location_a", "location_b"),
    250,
    "Получение расстояния вперёд",
);

assertEqual(
    getLocationConnectionDistance("location_b", "location_a"),
    250,
    "Получение расстояния назад",
);

assertEqual(
    getLocationConnectionDistance("location_a", "location_c"),
    undefined,
    "Отсутствие расстояния без связи",
);

registerLocationConnection({
    fromLocationId: "location_b",
    toLocationId: "location_c",
    bidirectional: false,
    distanceMeters: 400,
});

assertEqual(
    getLocationConnectionDistance("location_b", "location_c"),
    400,
    "Получение расстояния односторонней связи",
);

assertEqual(
    getLocationConnectionDistance("location_c", "location_b"),
    undefined,
    "Запрет обратного направления односторонней связи",
);

assertThrows(
    () => registerLocationConnection({
        fromLocationId: "location_a",
        toLocationId: "location_c",
        bidirectional: true,
        distanceMeters: 0,
    }),
    "Запрет нулевого расстояния",
);

assertThrows(
    () => registerLocationConnection({
        fromLocationId: "location_a",
        toLocationId: "location_c",
        bidirectional: true,
        distanceMeters: -100,
    }),
    "Запрет отрицательного расстояния",
);

assertThrows(
    () => registerLocationConnection({
        fromLocationId: "location_a",
        toLocationId: "location_c",
        bidirectional: true,
        distanceMeters: Number.NaN,
    }),
    "Защита от некорректного расстояния",
);

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");

clearLocationConnections();
clearLocations();