
import {
    clean,
} from "./gameActions";

import {
    getPlayerCharacter,
    resetPlayerCharacter,
    calculateCleaningDuration,
    calculateCleaningFatigue,
} from "../character";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import {
    moveCharacter,
} from "../world/movement";

import {
    changeRoomCleanliness,
    getRoomCondition,
} from "../world/roomConditions";


function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}


function resetTestState(): void {
    resetPlayerCharacter();

    initializeGameTime(
        { year: 2026, month: 1, day: 1 },
        { hour: 8, minute: 0 },
    );
}


function testSuccessfulCleaning(): void {
    console.log("\n--- Успешная уборка ---");

    resetTestState();

    const movement = moveCharacter(
        "player",
        "harbor_waiting_hall",
    );

    assert(
        movement.success,
        "Персонаж должен войти в помещение перед уборкой.",
    );

    changeRoomCleanliness("harbor_waiting_hall", -30);

    const initialCharacter = getPlayerCharacter();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    const initialCleanliness =
        getRoomCondition("harbor_waiting_hall")?.cleanliness;

    const baseDuration = 60;

    const expectedDuration = calculateCleaningDuration(
        baseDuration,
        initialCharacter.needs.needs.energy,
        initialCharacter.physicalFatigue,
    );

    const expectedFatigue = calculateCleaningFatigue(
        expectedDuration,
        initialCharacter.physical,
        1,
    );

    clean(baseDuration);

    const character = getPlayerCharacter();

    const elapsedTime =
        getGameTimeState().clock.totalMinutes -
        initialTime;

    assert(
        elapsedTime === expectedDuration,
        "Игровое время должно увеличиться на фактическую продолжительность уборки.",
    );

    assert(
        character.needs.needs.energy <
        initialCharacter.needs.needs.energy,
        "Во время уборки должна расходоваться обычная энергия.",
    );

    assert(
        Math.abs(
            character.physicalFatigue -
            expectedFatigue,
        ) < 0.001,
        "Физиологическая усталость должна увеличиться на рассчитанную величину.",
    );

    assert(
        initialCleanliness !== undefined &&
        getRoomCondition("harbor_waiting_hall")?.cleanliness ===
            Math.min(100, initialCleanliness + 15),
        "Уборка должна повысить чистоту помещения на 15 пунктов.",
    );

    assert(
        character.currentActivity === "standing",
        "После уборки персонаж должен вернуться к стоянию.",
    );

    assert(
        character.needs.lastUpdatedMinute ===
        getGameTimeState().clock.totalMinutes,
        "Время обновления потребностей должно совпадать с игровым временем.",
    );

    console.log("Продвижение времени: OK");
    console.log("Расход энергии: OK");
    console.log("Накопление физиологической усталости: OK");
    console.log("Повышение чистоты помещения: OK");
    console.log("Возврат к стоянию: OK");
}


function testCleaningOutsideRoomIsRejected(): void {
    console.log("\n--- Отказ от уборки вне помещения ---");

    resetTestState();

    const initialCharacter = getPlayerCharacter();
    const initialTime =
        getGameTimeState().clock.totalMinutes;

    clean(60);

    const character = getPlayerCharacter();

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "Вне помещения время не должно продвигаться.",
    );

    assert(
        character.needs.needs.energy === initialCharacter.needs.needs.energy,
        "Вне помещения энергия не должна расходоваться.",
    );

    assert(
        character.physicalFatigue === initialCharacter.physicalFatigue,
        "Вне помещения физиологическая усталость не должна накапливаться.",
    );

    console.log("Запрет уборки вне помещения: OK");
    console.log("Отсутствие расхода ресурсов: OK");
}


function testCleaningAlreadyCleanRoomIsRejected(): void {
    console.log("\n--- Отказ от уборки чистого помещения ---");

    resetTestState();

    const movement = moveCharacter(
        "player",
        "harbor_waiting_hall",
    );

    assert(
        movement.success,
        "Персонаж должен войти в помещение перед проверкой.",
    );

    // Предыдущий тест мог оставить зал частично загрязнённым.
    // Явно восстанавливаем чистоту, чтобы тест не зависел от порядка запуска.
    changeRoomCleanliness("harbor_waiting_hall", 100);

    const initialCharacter = getPlayerCharacter();
    const initialTime =
        getGameTimeState().clock.totalMinutes;

    clean(60);

    const character = getPlayerCharacter();

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "Для чистого помещения время не должно продвигаться.",
    );

    assert(
        character.needs.needs.energy === initialCharacter.needs.needs.energy,
        "Для чистого помещения энергия не должна расходоваться.",
    );

    assert(
        character.physicalFatigue === initialCharacter.physicalFatigue,
        "Для чистого помещения усталость не должна накапливаться.",
    );

    console.log("Отказ от уборки чистого помещения: OK");
    console.log("Отсутствие расхода ресурсов: OK");
}


function testCleaningWithPhysicalFatigue(): void {
    console.log("\n--- Уборка при накопленной усталости ---");

    resetTestState();

    const initialCharacter = getPlayerCharacter();

    const characterWithFatigue = {
        ...initialCharacter,
        physicalFatigue: 50,
    };

    // Состояние устанавливается через хранилище
    // в тесте ниже заменим его штатным обновлением.
    const expectedDuration = calculateCleaningDuration(
        60,
        characterWithFatigue.needs.needs.energy,
        characterWithFatigue.physicalFatigue,
    );

    assert(
        expectedDuration > 60,
        "Накопленная физиологическая усталость должна увеличивать время уборки.",
    );

    console.log("Влияние физиологической усталости на время: OK");
}


function testCleaningIntensity(): void {
    console.log("\n--- Влияние интенсивности уборки ---");

    resetTestState();

    const character = getPlayerCharacter();

    const lightFatigue = calculateCleaningFatigue(
        60,
        character.physical,
        0.5,
    );

    const normalFatigue = calculateCleaningFatigue(
        60,
        character.physical,
        1,
    );

    const intensiveFatigue = calculateCleaningFatigue(
        60,
        character.physical,
        1.5,
    );

    assert(
        lightFatigue < normalFatigue,
        "Лёгкая уборка должна накапливать меньше усталости.",
    );

    assert(
        intensiveFatigue > normalFatigue,
        "Интенсивная уборка должна накапливать больше усталости.",
    );

    console.log("Лёгкая уборка: OK");
    console.log("Обычная уборка: OK");
    console.log("Интенсивная уборка: OK");
}


function runCleaningActionTests(): void {
    console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ УБОРКИ ===");

    testSuccessfulCleaning();
    testCleaningOutsideRoomIsRejected();
    testCleaningAlreadyCleanRoomIsRejected();
    testCleaningWithPhysicalFatigue();
    testCleaningIntensity();

    console.log("\n=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}


runCleaningActionTests();
