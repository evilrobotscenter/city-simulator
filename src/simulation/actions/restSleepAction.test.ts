
import {
    rest,
    sleep,
} from "./gameActions";

import {
    getPlayerCharacter,
    resetPlayerCharacter,
    updatePlayerCharacter,
} from "../character";

import type {
    SleepSurface,
} from "../character/sleepQuality";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

/**
 * Интеграционные тесты отдыха и сна.
 *
 * Проверяем восстановление физиологической усталости
 * через игровые действия, а не только отдельные расчёты.
 */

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

    const character = getPlayerCharacter();

    updatePlayerCharacter({
        ...character,
        physicalFatigue: 80,
    });
}

function testRestRecovery(): void {
    console.log("\n--- Восстановление после отдыха ---");

    resetTestState();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    rest();

    const character = getPlayerCharacter();

    const elapsedTime =
        getGameTimeState().clock.totalMinutes - initialTime;

    assert(
        character.physicalFatigue === 78,
        "За час отдыха усталость должна снизиться на 2 пункта.",
    );

    assert(
        elapsedTime === 60,
        "Отдых должен продвинуть игровое время на 60 минут.",
    );

    assert(
        character.currentActivity === "standing",
        "После отдыха персонаж должен вернуться к стоянию.",
    );

    assert(
        character.needs.lastUpdatedMinute ===
        getGameTimeState().clock.totalMinutes,
        "Потребности должны обновиться вместе с игровым временем.",
    );

    console.log("Восстановление усталости: OK");
    console.log("Продвижение времени: OK");
    console.log("Возврат к стоянию: OK");
}

function testSleepRecovery(
    surface: SleepSurface,
    expectedFatigue: number,
    description: string,
): void {
    console.log(`\n--- ${description} ---`);

    resetTestState();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    sleep(surface);

    const character = getPlayerCharacter();

    const elapsedTime =
        getGameTimeState().clock.totalMinutes - initialTime;

    assert(
        Math.abs(character.physicalFatigue - expectedFatigue) < 0.001,
        `После сна усталость должна составлять ${expectedFatigue}.`,
    );

    assert(
        elapsedTime === 480,
        "Сон должен продвинуть игровое время на 480 минут.",
    );

    assert(
        character.currentActivity === "standing",
        "После сна персонаж должен вернуться к стоянию.",
    );

    assert(
        character.needs.lastUpdatedMinute ===
        getGameTimeState().clock.totalMinutes,
        "Потребности должны обновиться вместе с игровым временем.",
    );

    console.log(`Восстановление усталости: OK (${expectedFatigue})`);
    console.log("Продвижение времени: OK");
    console.log("Возврат к стоянию: OK");
}

function runRestSleepActionTests(): void {
    console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ ОТДЫХА И СНА ===");

    testRestRecovery();

    testSleepRecovery(
        "bed",
        32,
        "Сон в кровати",
    );

    testSleepRecovery(
        "sofa",
        44,
        "Сон на диване",
    );

    testSleepRecovery(
        "floor",
        56,
        "Сон на полу",
    );

    console.log("\n=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runRestSleepActionTests();
