
import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    addInjury,
} from "./healthSimulation";

import {
    addIllness,
} from "./illnessSimulation";

import {
    advancePlayerTimeBy,
} from "../actions/playerTime";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ВОССТАНОВЛЕНИЯ ЗДОРОВЬЯ ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

// Начальное состояние.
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

let character = getPlayerCharacter();

// Добавляем лёгкую травму.
character = {
    ...character,
    health: addInjury(character.health, {
        id: "integration-test-injury",
        name: "Синяк",
        description: "Небольшой синяк",
        damage: 10,
        bleeding: false,
        pain: 5,
        occurredAt: 0,
        requiresTreatment: false,
    }),
};

// Добавляем заболевание без необходимости лечения.
character = {
    ...character,
    health: addIllness(character.health, {
        id: "integration-test-illness",
        name: "Простуда",
        description: "Лёгкое заболевание",
        severityValue: 10,
        contractedAt: 0,
        contagious: false,
        recoveryProgress: 0,
        requiresTreatment: false,
    }),
};

// Добавляем заболевание, требующее лечения.
character = {
    ...character,
    health: addIllness(character.health, {
        id: "integration-test-treated-illness",
        name: "Инфекция",
        description: "Заболевание, требующее лечения",
        severityValue: 40,
        contractedAt: 0,
        contagious: true,
        recoveryProgress: 0,
        requiresTreatment: true,
    }),
};

updatePlayerCharacter(character);

// Продвигаем игровое время на пять часов.
advancePlayerTimeBy(300);

const updatedCharacter = getPlayerCharacter();

// Проверяем травму.
const injury = updatedCharacter.health.injuries.find(
    (item) => item.id === "integration-test-injury",
);

assert(
    injury !== undefined,
    "Травма неожиданно исчезла.",
);

assert(
    injury.recoveryProgress === 10,
    `Ожидалось 10% восстановления травмы, получено ${injury.recoveryProgress}%.`,
);

console.log("Восстановление травмы: OK");

// Проверяем естественное восстановление заболевания.
const illness = updatedCharacter.health.illnesses.find(
    (item) => item.id === "integration-test-illness",
);

assert(
    illness !== undefined,
    "Заболевание неожиданно исчезло.",
);

assert(
    illness.recoveryProgress > 0,
    "Заболевание не восстанавливается.",
);

console.log(
    "Восстановление заболевания:",
    illness.recoveryProgress,
    "% — OK",
);

// Проверяем заболевание, требующее лечения.
const treatedIllness = updatedCharacter.health.illnesses.find(
    (item) => item.id === "integration-test-treated-illness",
);

assert(
    treatedIllness !== undefined,
    "Заболевание, требующее лечения, неожиданно исчезло.",
);

assert(
    treatedIllness.recoveryProgress === 0,
    "Заболевание, требующее лечения, не должно восстанавливаться.",
);

console.log("Блокировка восстановления без лечения: OK");

// Проверяем игровое время.
const gameTime = getGameTimeState().clock.time;

assert(
    gameTime.hour === 13 && gameTime.minute === 0,
    `Ожидалось 13:00, получено ${gameTime.hour}:${gameTime.minute}.`,
);

console.log("Продвижение игрового времени: OK");

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ПРОЙДЕН ===");
