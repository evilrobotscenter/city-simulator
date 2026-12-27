
import {
    createHealthState,
} from "./healthState";

import {
    addInjury,
} from "./healthSimulation";

import {
    recoverInjuries,
} from "./injuryRecoverySimulation";

console.log("=== ТЕСТЫ ВОССТАНОВЛЕНИЯ ТРАВМ ===");

// 1. Лёгкая травма: 2% за час.
const lightHealth = addInjury(
    createHealthState(),
    {
        id: "light",
        name: "Синяк",
        description: "Небольшой синяк",
        damage: 10,
        bleeding: false,
        pain: 5,
        occurredAt: 0,
        requiresTreatment: false,
    },
);

const lightRecovered = recoverInjuries(lightHealth, 5);

if (lightRecovered.injuries[0].recoveryProgress !== 10) {
    throw new Error("Лёгкая травма восстанавливается неправильно.");
}

console.log("Лёгкая травма: OK");

// 2. Тяжёлая травма: 0.4% за час.
const severeHealth = addInjury(
    createHealthState(),
    {
        id: "severe",
        name: "Глубокая рана",
        description: "Тяжёлая рана",
        damage: 60,
        bleeding: false,
        pain: 70,
        occurredAt: 0,
        requiresTreatment: false,
    },
);

const severeRecovered = recoverInjuries(severeHealth, 5);

if (severeRecovered.injuries[0].recoveryProgress !== 2) {
    throw new Error("Тяжёлая травма восстанавливается неправильно.");
}

console.log("Тяжёлая травма: OK");

// 3. Кровотечение блокирует восстановление.
const bleedingHealth = addInjury(
    createHealthState(),
    {
        id: "bleeding",
        name: "Кровоточащая рана",
        description: "Рана с кровотечением",
        damage: 40,
        bleeding: true,
        pain: 50,
        occurredAt: 0,
        requiresTreatment: true,
    },
);

const bleedingRecovered = recoverInjuries(bleedingHealth, 10);

if (bleedingRecovered.injuries[0].recoveryProgress !== 0) {
    throw new Error("Кровотечение не блокирует восстановление.");
}

console.log("Кровотечение: OK");

// 4. Критическая травма требует лечения.
const criticalHealth = addInjury(
    createHealthState(),
    {
        id: "critical",
        name: "Критическая рана",
        description: "Опасная травма",
        damage: 90,
        bleeding: false,
        pain: 90,
        occurredAt: 0,
        requiresTreatment: true,
    },
);

const criticalRecovered = recoverInjuries(criticalHealth, 10);

if (criticalRecovered.injuries[0].recoveryProgress !== 0) {
    throw new Error("Критическая травма зажила без лечения.");
}

console.log("Критическая травма: OK");

// 5. Завершение восстановления при достижении 100%.
const almostHealedHealth = addInjury(
    createHealthState(),
    {
        id: "almost-healed",
        name: "Почти зажившая рана",
        description: "Небольшая рана",
        damage: 10,
        bleeding: false,
        pain: 5,
        occurredAt: 0,
        requiresTreatment: false,
        recoveryProgress: 99,
    },
);

const almostHealed = recoverInjuries(almostHealedHealth, 10);

if (almostHealed.injuries.length !== 0) {
    throw new Error("Полностью зажившая травма не была удалена.");
}

console.log("Завершение восстановления: OK");

// 6. Проверка отрицательного времени.
let invalidTimeRejected = false;

try {
    recoverInjuries(createHealthState(), -1);
} catch {
    invalidTimeRejected = true;
}

if (!invalidTimeRejected) {
    throw new Error("Отрицательное время не было отклонено.");
}

console.log("Проверка времени: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
