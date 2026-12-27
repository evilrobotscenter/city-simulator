import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    sleep,
} from "../actions/gameActions";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import type {
    SleepSurface,
} from "./sleepQuality";

console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ СНА ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

function prepareCharacter(energy: number): void {
    resetPlayerCharacter();

    initializeGameTime(
        {
            year: 2026,
            month: 1,
            day: 1,
        },
        {
            hour: 8,
            minute: 0,
        },
    );

    const character = getPlayerCharacter();

    updatePlayerCharacter({
        ...character,
        needs: {
            ...character.needs,
            lastUpdatedMinute: 0,
            needs: {
                ...character.needs.needs,
                energy,
            },
        },
    });
}

function testSleepSurface(
    surface: SleepSurface,
): number {
    prepareCharacter(20);

    sleep(surface);

    const character = getPlayerCharacter();

    assert(
        character.currentActivity === "standing",
        `После сна на "${surface}" персонаж должен стоять.`,
    );

    assert(
        getGameTimeState().clock.time.hour === 16,
        `После сна на "${surface}" ожидалось 16:00.`,
    );

    return character.needs.needs.energy - 20;
}

// Проверяем кровать, диван и пол.
const bedRecovery = testSleepSurface("bed");
const sofaRecovery = testSleepSurface("sofa");
const floorRecovery = testSleepSurface("floor");

assert(
    bedRecovery > sofaRecovery,
    "Кровать должна восстанавливать больше энергии, чем диван.",
);

assert(
    sofaRecovery > floorRecovery,
    "Диван должен восстанавливать больше энергии, чем пол.",
);

assert(
    Math.abs(sofaRecovery / bedRecovery - 0.75) < 0.001,
    "Диван должен восстанавливать 75% энергии от кровати.",
);

assert(
    Math.abs(floorRecovery / bedRecovery - 0.5) < 0.001,
    "Пол должен восстанавливать 50% энергии от кровати.",
);

console.log("Качество сна через игровую систему: OK");
console.log("Возвращение к обычной активности: OK");

// Проверяем сон через полночь.
prepareCharacter(90);

initializeGameTime(
    {
        year: 2026,
        month: 1,
        day: 1,
    },
    {
        hour: 22,
        minute: 0,
    },
);

const characterBeforeNightSleep = getPlayerCharacter();

updatePlayerCharacter({
    ...characterBeforeNightSleep,
    needs: {
        ...characterBeforeNightSleep.needs,
        lastUpdatedMinute: 0,
        needs: {
            ...characterBeforeNightSleep.needs.needs,
            hunger: 85,
            thirst: 90,
            energy: 90,
            hygiene: 95,
            mood: 75,
            health: 100,
        },
    },
});

sleep();

const updatedCharacter = getPlayerCharacter();
const gameTime = getGameTimeState();

assert(
    gameTime.clock.date.year === 2026 &&
    gameTime.clock.date.month === 1 &&
    gameTime.clock.date.day === 2,
    "Дата после сна рассчитана неправильно.",
);

assert(
    gameTime.clock.time.hour === 6 &&
    gameTime.clock.time.minute === 0,
    "После восьми часов сна ожидалось 06:00.",
);

console.log("Продвижение времени через полночь: OK");

assert(
    updatedCharacter.needs.needs.energy === 100,
    "Энергия должна восстановиться до 100.",
);

assert(
    Math.abs(updatedCharacter.needs.needs.hunger - 78.6) < 0.001,
    "Неправильно рассчитан расход голода.",
);

assert(
    Math.abs(updatedCharacter.needs.needs.thirst - 80.4) < 0.001,
    "Неправильно рассчитан расход жажды.",
);

assert(
    Math.abs(updatedCharacter.needs.needs.hygiene - 93.8) < 0.001,
    "Неправильно рассчитано снижение гигиены.",
);

console.log("Восстановление энергии: OK");
console.log("Расход потребностей: OK");

console.log("=== ВСЕ ИНТЕГРАЦИОННЫЕ ТЕСТЫ СНА ПРОЙДЕНЫ ===");