
import {
    registerLocation,
    getLocation,
    getAllLocations,
    getChildLocations,
    setLocationAccessibility,
    clearLocations,
} from "./locationState";

import type {
    RoomPurpose,
} from "./types";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

function expectError(
    action: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

function createLocation(
    id: string,
    name: string,
    type: "district" | "building" | "room",
    parentLocationId: string | null = null,
    purpose?: RoomPurpose,
) {
    return {
        id,
        name,
        description: `Описание: ${name}`,
        type,
        parentLocationId,
        accessible: true,
        ...(purpose !== undefined ? { purpose } : {}),
    };
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА ЛОКАЦИЙ ===");

clearLocations();

registerLocation(
    createLocation("harbor", "Портовый район", "district"),
);

registerLocation(
    createLocation(
        "terminal",
        "Морской терминал",
        "building",
        "harbor",
    ),
);

registerLocation(
    createLocation(
        "terminal-hall",
        "Зал ожидания",
        "room",
        "terminal",
    ),
);

assert(
    getAllLocations().length === 3,
    "Регистрация локаций не работает.",
);

console.log("Регистрация локаций: OK");

assert(
    getLocation("terminal")?.name === "Морской терминал",
    "Поиск локации не работает.",
);

console.log("Поиск локации: OK");

assert(
    getChildLocations("harbor").length === 1,
    "Поиск дочерних локаций не работает.",
);

assert(
    getChildLocations("terminal")[0]?.id === "terminal-hall",
    "Вложенность локаций работает неправильно.",
);

console.log("Вложенность локаций: OK");

// Проверяем назначение жилых помещений.

registerLocation(
    createLocation(
        "apartment-kitchen",
        "Кухня",
        "room",
        "terminal",
        "kitchen",
    ),
);

registerLocation(
    createLocation(
        "apartment-bedroom",
        "Спальня",
        "room",
        "terminal",
        "bedroom",
    ),
);

assert(
    getLocation("apartment-kitchen")?.purpose === "kitchen",
    "Назначение кухни не сохраняется.",
);

assert(
    getLocation("apartment-bedroom")?.purpose === "bedroom",
    "Назначение спальни не сохраняется.",
);

assert(
    getChildLocations("terminal").length === 3,
    "Помещения не добавляются в родительскую локацию.",
);

console.log("Назначение жилых помещений: OK");

expectError(
    () => registerLocation(
        createLocation(
            "invalid-kitchen",
            "Неправильная кухня",
            "building",
            "harbor",
            "kitchen",
        ),
    ),
    "Назначение помещения должно быть запрещено для здания.",
);

console.log("Защита от назначения помещения зданию: OK");

expectError(
    () => registerLocation(
        createLocation("terminal", "Дубликат", "building"),
    ),
    "Дубликаты должны запрещаться.",
);

console.log("Защита от дубликатов: OK");

expectError(
    () => registerLocation(
        createLocation(
            "unknown-room",
            "Неизвестная комната",
            "room",
            "unknown-building",
        ),
    ),
    "Нельзя создавать локацию с неизвестным родителем.",
);

console.log("Защита от неизвестного родителя: OK");

setLocationAccessibility("terminal", false);

assert(
    getLocation("terminal")?.accessible === false,
    "Изменение доступности не работает.",
);

console.log("Управление доступностью: OK");

assert(
    getLocation("missing") === undefined,
    "Несуществующая локация должна возвращать undefined.",
);

console.log("Проверка отсутствующей локации: OK");

clearLocations();

assert(
    getAllLocations().length === 0,
    "Очистка хранилища не работает.",
);

console.log("Очистка хранилища: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
