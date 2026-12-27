import {
    getPlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    getCharacterLocation,
    getLocation,
    getAllLocations,
    setLocationAccessibility,
    getRoomCondition,
    changeRoomCleanliness,
} from "../world";

import {
    advanceGameTimeBy,
    getGameTimeState,
} from "../time/store";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ОШИБКА: ${message}`);
    }
}

function runTests(): void {
    const character = getPlayerCharacter();
    const location = getCharacterLocation("player");
    const initialLocationCount = getAllLocations().length;

    assert(
        initialLocationCount > 0,
        "Начальный мир должен содержать локации",
    );

    assert(
        character.id === "player",
        "Создание главной героини",
    );

    assert(
        location?.currentLocationId === "harbor",
        "Регистрация героини в морском терминале",
    );

    assert(
        getLocation("harbor") !== undefined,
        "Создание стартовой локации",
    );

    const initialTime = getGameTimeState();
    assert(
        initialTime.clock.time.hour === 8 &&
        initialTime.clock.time.minute === 0,
        "Игровое время должно начинаться в 08:00",
    );

    changeRoomCleanliness("harbor_waiting_hall", -35);
    setLocationAccessibility("harbor", false);
    advanceGameTimeBy(180);

    assert(
        getRoomCondition("harbor_waiting_hall")?.cleanliness === 65,
        "Тест должен изменить динамическое состояние помещения",
    );
    assert(
        getLocation("harbor")?.accessible === false,
        "Тест должен изменить доступность локации",
    );
    assert(
        getGameTimeState().clock.time.hour === 11,
        "Тест должен продвинуть игровое время",
    );

    resetPlayerCharacter();

    const resetCharacter = getPlayerCharacter();
    const resetLocation = getCharacterLocation("player");

    assert(
        resetCharacter.id === "player",
        "Сброс главной героини",
    );

    assert(
        resetLocation?.currentLocationId === "harbor",
        "Возвращение героини в стартовую локацию",
    );

    assert(
        getAllLocations().length === initialLocationCount,
        "Сброс должен заново создать начальный набор локаций без дубликатов",
    );

    assert(
        getRoomCondition("harbor_waiting_hall")?.cleanliness === 100,
        "Полный сброс должен восстанавливать исходную чистоту помещений",
    );

    assert(
        getLocation("harbor")?.accessible === true,
        "Полный сброс должен восстанавливать доступность локаций",
    );

    const resetTime = getGameTimeState();
    assert(
        resetTime.clock.time.hour === 8 &&
        resetTime.clock.time.minute === 0 &&
        resetTime.gameDay === 1,
        "Полный сброс должен возвращать игровое время к началу",
    );

    console.log("=== ТЕСТЫ ИНТЕГРАЦИИ ПЕРСОНАЖА И МИРА ===");
    console.log("Создание героини: OK");
    console.log("Стартовая локация: OK");
    console.log("Регистрация морского терминала: OK");
    console.log("Сброс динамического состояния мира: OK");
    console.log("Сброс игрового времени: OK");
    console.log("Повторная инициализация мира: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
