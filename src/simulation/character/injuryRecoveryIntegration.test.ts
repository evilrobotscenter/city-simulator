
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

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ВОССТАНОВЛЕНИЯ ===");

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

updatePlayerCharacter(character);

console.log(
    "Прогресс до:",
    getPlayerCharacter().health.injuries[0].recoveryProgress,
);

// Продвигаем игровое время на пять часов.
advancePlayerTimeBy(300);

const updatedCharacter = getPlayerCharacter();

const injury = updatedCharacter.health.injuries.find(
    (item) => item.id === "integration-test-injury",
);

if (!injury) {
    throw new Error("Травма неожиданно исчезла.");
}

if (injury.recoveryProgress !== 10) {
    throw new Error(
        `Ожидалось 10%, получено ${injury.recoveryProgress}%.`,
    );
}

console.log("Прогресс после:", injury.recoveryProgress);

console.log(
    "Игровое время:",
    getGameTimeState().clock.time,
);

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ПРОЙДЕН ===");
