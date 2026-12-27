import {
    getPlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    getCharacterLocation,
    getLocation,
    getAllLocations,
} from "../world";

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
        "Сброс персонажа не должен повторно регистрировать локации",
    );

    console.log("=== ТЕСТЫ ИНТЕГРАЦИИ ПЕРСОНАЖА И МИРА ===");
    console.log("Создание героини: OK");
    console.log("Стартовая локация: OK");
    console.log("Регистрация морского терминала: OK");
    console.log("Сброс персонажа: OK");
    console.log("Повторная инициализация мира: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();