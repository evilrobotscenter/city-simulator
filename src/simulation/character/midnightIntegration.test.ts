
import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    addInjury,
} from "./healthSimulation";

import {
    advancePlayerTimeBy,
} from "../actions/playerTime";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

console.log("=== ТЕСТ ПЕРЕХОДА ЧЕРЕЗ ПОЛНОЧЬ ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

// Сбрасываем состояние персонажа.
resetPlayerCharacter();

// Устанавливаем 1 января, 22:00.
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

let character = getPlayerCharacter();

// Добавляем лёгкую травму.
character = {
    ...character,
    health: addInjury(character.health, {
        id: "midnight-test-injury",
        name: "Синяк",
        description: "Небольшой синяк",
        damage: 10,
        bleeding: false,
        pain: 5,
        occurredAt: 0,
        requiresTreatment: false,
    }),
};

updatePlayerCharacter(character);

console.log("Начало: 1 января, 22:00");

// Продвигаем время на 9 часов.
// Ожидаемый результат: 2 января, 07:00.
advancePlayerTimeBy(540);

const updatedCharacter = getPlayerCharacter();
const gameTime = getGameTimeState();

// Проверяем дату.
assert(
    gameTime.clock.date.year === 2026 &&
    gameTime.clock.date.month === 1 &&
    gameTime.clock.date.day === 2,
    "Дата после полуночи рассчитана неправильно.",
);

console.log("Переход на следующий день: OK");

// Проверяем время.
assert(
    gameTime.clock.time.hour === 7 &&
    gameTime.clock.time.minute === 0,
    "Ожидалось 07:00 после девяти часов.",
);

console.log("Расчёт времени: OK");

// Проверяем восстановление травмы за девять часов.
const injury = updatedCharacter.health.injuries.find(
    (item) => item.id === "midnight-test-injury",
);

assert(
    injury !== undefined,
    "Травма неожиданно исчезла.",
);

assert(
    injury.recoveryProgress === 18,
    `Ожидалось 18% восстановления, получено ${injury.recoveryProgress}%.`,
);

console.log(
    "Восстановление через полночь:",
    injury.recoveryProgress,
    "% — OK",
);

// Проверяем суточный счётчик физиологии.
assert(
    updatedCharacter.nutrition.dailyElapsedMinutes === 420,
    `Ожидалось 420 минут после полуночи, получено ${updatedCharacter.nutrition.dailyElapsedMinutes}.`,
);

console.log("Суточная физиология: OK");

console.log("=== ТЕСТ ПЕРЕХОДА ЧЕРЕЗ ПОЛНОЧЬ ПРОЙДЕН ===");
