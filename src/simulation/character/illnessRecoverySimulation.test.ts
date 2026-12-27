
import {
    createHealthState,
} from "./healthState";

import {
    addIllness,
} from "./illnessSimulation";

import {
    recoverIllnesses,
} from "./illnessRecoverySimulation";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

function createTestIllness(
    requiresTreatment: boolean = false,
) {
    return {
        id: "test-illness",
        name: "Тестовая болезнь",
        description: "Заболевание для проверки восстановления.",
        severityValue: 10,
        contractedAt: 0,
        contagious: false,
        recoveryProgress: 0,
        requiresTreatment,
    };
}

console.log("=== ТЕСТЫ ЕСТЕСТВЕННОГО ВОССТАНОВЛЕНИЯ ===");

// 1. Естественное восстановление
let health = addIllness(
    createHealthState(),
    createTestIllness(),
);

health = recoverIllnesses(health, 10);

assert(
    health.illnesses[0].recoveryProgress > 0,
    "Заболевание должно восстанавливаться.",
);

console.log("Естественное восстановление: OK");

// 2. Влияние иммунитета
const lowImmunityHealth = {
    ...addIllness(createHealthState(), createTestIllness()),
    immunity: 20,
};

const highImmunityHealth = {
    ...addIllness(createHealthState(), createTestIllness()),
    immunity: 100,
};

const lowResult = recoverIllnesses(
    lowImmunityHealth,
    10,
);

const highResult = recoverIllnesses(
    highImmunityHealth,
    10,
);

assert(
    highResult.illnesses[0].recoveryProgress >
    lowResult.illnesses[0].recoveryProgress,
    "Высокий иммунитет должен ускорять восстановление.",
);

console.log("Влияние иммунитета: OK");

// 3. Необходимость лечения
let untreatedHealth = addIllness(
    createHealthState(),
    createTestIllness(true),
);

untreatedHealth = recoverIllnesses(
    untreatedHealth,
    24,
);

assert(
    untreatedHealth.illnesses[0].recoveryProgress === 0,
    "Болезнь, требующая лечения, не должна восстанавливаться.",
);

console.log("Блокировка без лечения: OK");

// 4. Полное восстановление
const nearlyRecoveredHealth = {
    ...addIllness(createHealthState(), createTestIllness()),
    illnesses: [
        {
            ...addIllness(
                createHealthState(),
                createTestIllness(),
            ).illnesses[0],
            recoveryProgress: 99,
        },
    ],
};

const recoveredHealth = recoverIllnesses(
    nearlyRecoveredHealth,
    100,
);

assert(
    recoveredHealth.illnesses.length === 0,
    "Полностью восстановленное заболевание должно удаляться.",
);

console.log("Полное восстановление: OK");

// 5. Проверка некорректного времени
let invalidTimeRejected = false;

try {
    recoverIllnesses(createHealthState(), -1);
} catch {
    invalidTimeRejected = true;
}

assert(
    invalidTimeRejected,
    "Отрицательное время должно вызывать ошибку.",
);

console.log("Проверка времени: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
