import {
    eat,
} from "./gameActions";

import {
    getPlayerCharacter,
    resetPlayerCharacter,
} from "../character";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function runActionTests(): void {
    console.log("=== ТЕСТЫ ДЕЙСТВИЙ ПЕРСОНАЖА ===");

    resetPlayerCharacter();

    initializeGameTime(
        { year: 2026, month: 1, day: 1 },
        { hour: 8, minute: 0 },
    );

    const initialHunger =
        getPlayerCharacter().needs.needs.hunger;

    const initialMinutes =
        getGameTimeState().clock.totalMinutes;

    eat();

    const character = getPlayerCharacter();
    const timeState = getGameTimeState();

    assert(
        timeState.clock.totalMinutes - initialMinutes === 25,
        "Еда должна занимать 25 минут.",
    );

    assert(
        character.needs.needs.hunger > initialHunger,
        "После еды сытость должна повыситься.",
    );

    assert(
        character.needs.lastUpdatedMinute === 25,
        "Время обновления потребностей должно совпадать с игровым.",
    );

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runActionTests();