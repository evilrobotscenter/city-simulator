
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
    getCharacterAvailableMoves,
    moveCharacter,
    isCharacterAtRoomPurpose,
    clearCharacterLocations,
} from "./movementState";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`Ошибка теста: ${message}`);
    }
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

    assert(thrown, message);
}

function setup(): void {
    clearCharacterLocations();
    clearLocationConnections();
    clearLocations();

    registerLocation({
        id: "harbor",
        name: "Морской терминал",
        description: "Начальная локация.",
        type: "facility",
        parentLocationId: null,
        accessible: true,
    });

    registerLocation({
        id: "park",
        name: "Парк",
        description: "Открытая территория.",
        type: "park",
        parentLocationId: null,
        accessible: true,
    });

    registerLocation({
        id: "closed",
        name: "Закрытая территория",
        description: "Недоступная локация.",
        type: "facility",
        parentLocationId: null,
        accessible: false,
    });

    registerLocation({
        id: "apartment",
        name: "Квартира",
        description: "Жилое помещение.",
        type: "building",
        parentLocationId: null,
        accessible: true,
    });

    registerLocation({
        id: "kitchen",
        name: "Кухня",
        description: "Кухня квартиры.",
        type: "room",
        parentLocationId: "apartment",
        accessible: true,
        purpose: "kitchen",
    });

    registerLocation({
        id: "bedroom",
        name: "Спальня",
        description: "Спальня квартиры.",
        type: "room",
        parentLocationId: "apartment",
        accessible: true,
        purpose: "bedroom",
    });

    registerLocation({
        id: "closed-kitchen",
        name: "Закрытая кухня",
        description: "Недоступное помещение.",
        type: "room",
        parentLocationId: "apartment",
        accessible: false,
        purpose: "kitchen",
    });
}

function runTests(): void {
    console.log("=== ТЕСТЫ СИСТЕМЫ ПЕРЕМЕЩЕНИЯ ===");

    setup();

    registerCharacterLocation("player", "harbor");

    assert(
        getCharacterLocation("player")?.currentLocationId === "harbor",
        "Регистрация положения персонажа",
    );

    console.log("Регистрация положения: OK");

    // Проверка назначения текущей локации.

    assert(
        !isCharacterAtRoomPurpose("player", "kitchen"),
        "Персонаж не находится на кухне",
    );

    assert(
        !isCharacterAtRoomPurpose("unknown", "kitchen"),
        "Неизвестный персонаж не находится на кухне",
    );

    console.log("Проверка отсутствующего положения: OK");

    // Переходим в квартиру и проверяем, что здание не считается кухней.

    registerLocationConnection({
        fromLocationId: "harbor",
        toLocationId: "apartment",
        bidirectional: true,
        distanceMeters: 100,
    });

    moveCharacter("player", "apartment");

    assert(
        !isCharacterAtRoomPurpose("player", "kitchen"),
        "Здание не считается кухней",
    );

    console.log("Проверка типа локации: OK");

    // Проверяем назначение комнат.

    registerLocationConnection({
        fromLocationId: "apartment",
        toLocationId: "kitchen",
        bidirectional: true,
        distanceMeters: 10,
    });

    registerLocationConnection({
        fromLocationId: "apartment",
        toLocationId: "bedroom",
        bidirectional: true,
        distanceMeters: 10,
    });

    registerLocationConnection({
        fromLocationId: "apartment",
        toLocationId: "closed-kitchen",
        bidirectional: true,
        distanceMeters: 10,
    });

    moveCharacter("player", "kitchen");

    assert(
        isCharacterAtRoomPurpose("player", "kitchen"),
        "Персонаж находится на доступной кухне",
    );

    assert(
        !isCharacterAtRoomPurpose("player", "bedroom"),
        "Кухня не считается спальней",
    );

    console.log("Проверка назначения кухни: OK");

moveCharacter("player", "apartment");
moveCharacter("player", "bedroom");

assert(
    getCharacterLocation("player")?.currentLocationId === "bedroom",
    "Персонаж переместился из кухни через квартиру в спальню",
);

assert(
    !isCharacterAtRoomPurpose("player", "kitchen"),
    "Спальня не считается кухней",
);

    assert(
        isCharacterAtRoomPurpose("player", "bedroom"),
        "Персонаж находится в спальне",
    );

    console.log("Проверка назначения спальни: OK");

    moveCharacter("player", "apartment");

    assert(
        !isCharacterAtRoomPurpose("player", "kitchen"),
        "Родительское здание не считается кухней",
    );

    console.log("Проверка родительской локации: OK");

    // Запрет перехода без зарегистрированной связи.

    const disconnectedMove = moveCharacter("player", "park");

    assert(
        !disconnectedMove.success,
        "Нельзя перейти без зарегистрированной связи",
    );

    assert(
        getCharacterLocation("player")?.currentLocationId === "apartment",
        "Положение не меняется после запрещённого перехода",
    );

    assert(
        disconnectedMove.distanceMeters === undefined &&
        disconnectedMove.durationMinutes === undefined,
        "Неуспешный переход не содержит расчётов",
    );

    console.log("Запрет перехода без связи: OK");

    // Создаём двусторонние связи.

    registerLocationConnection({
        fromLocationId: "apartment",
        toLocationId: "park",
        bidirectional: true,
        distanceMeters: 100,
    });

    registerLocationConnection({
        fromLocationId: "apartment",
        toLocationId: "closed",
        bidirectional: true,
        distanceMeters: 150,
    });

    // Проверка доступных переходов.

    const availableMoves = getCharacterAvailableMoves("player");

    assert(
        availableMoves.length === 4,
        "Получение только доступных соседних локаций",
    );

    assert(
        !availableMoves.some(item => item.id === "closed"),
        "Закрытая локация исключена из доступных переходов",
    );

    console.log("Получение доступных переходов: OK");
    console.log("Фильтрация недоступных локаций: OK");

    // Неизвестный персонаж.

    assert(
        getCharacterAvailableMoves("unknown").length === 0,
        "Неизвестный персонаж не имеет доступных переходов",
    );

    console.log("Обработка неизвестного персонажа: OK");

    // Успешное перемещение.

    const moveResult = moveCharacter("player", "park");

    assert(
        moveResult.success,
        "Перемещение по зарегистрированной связи",
    );

    assert(
        moveResult.distanceMeters === 100,
        "Расстояние перемещения равно 100 метрам",
    );

    assert(
        moveResult.durationMinutes === 2,
        "Время перемещения равно 2 минутам",
    );

    console.log("Перемещение по зарегистрированной связи: OK");
    console.log("Расстояние перемещения: OK");
    console.log("Расчёт времени перемещения: OK");

    assert(
        getCharacterLocation("player")?.currentLocationId === "park",
        "Положение персонажа обновлено",
    );

    console.log("Обновление положения: OK");

    // Проверка доступных направлений после перемещения.

    const returnMoves = getCharacterAvailableMoves("player");

    assert(
        returnMoves.length === 1 &&
        returnMoves[0]?.id === "apartment",
        "Персонаж может вернуться по двусторонней связи",
    );

    console.log("Обновление доступных переходов: OK");

    // Запрет перемещения на месте.

    const sameLocationMove = moveCharacter("player", "park");

    assert(
        !sameLocationMove.success,
        "Нельзя переместиться в текущую локацию",
    );

    assert(
        sameLocationMove.distanceMeters === undefined &&
        sameLocationMove.durationMinutes === undefined,
        "Перемещение на месте не содержит расчётов",
    );

    console.log("Запрет перемещения на месте: OK");

    // Запрет перемещения в закрытую локацию.

    assertThrows(
        () => moveCharacter("player", "closed"),
        "Нельзя переместиться в закрытую локацию",
    );

    console.log("Запрет недоступной локации: OK");

    // Защита от неизвестной локации.

    assertThrows(
        () => moveCharacter("player", "unknown"),
        "Нельзя переместиться в неизвестную локацию",
    );

    console.log("Защита от неизвестной локации: OK");

    // Защита от регистрации в неизвестной локации.

    assertThrows(
        () => registerCharacterLocation("other", "unknown"),
        "Нельзя зарегистрировать персонажа в неизвестной локации",
    );

    console.log("Проверка неизвестной стартовой локации: OK");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
