
import {
    calculateTrainingResult,
} from "./trainingResultCalculations";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    TrainingSession,
} from "./trainingTypes";

console.log("=== ТЕСТЫ РЕЗУЛЬТАТОВ ТРЕНИРОВОК ===");

const physical: PhysicalAttributes = {
    strength: 30,
    endurance: 30,
    fitness: 30,
};

const cardio: TrainingSession = {
    discipline: "cardio",
    intensity: "moderate",
    durationMinutes: 60,
};

const strength: TrainingSession = {
    discipline: "strength",
    intensity: "moderate",
    durationMinutes: 60,
};

const martialArts: TrainingSession = {
    discipline: "martial_arts",
    intensity: "high",
    durationMinutes: 60,
};

const cardioResult = calculateTrainingResult(
    cardio,
    physical,
);

const strengthResult = calculateTrainingResult(
    strength,
    physical,
);

const martialResult = calculateTrainingResult(
    martialArts,
    physical,
);

// Кардио лучше развивает выносливость.
if (
    cardioResult.enduranceGain <=
    strengthResult.enduranceGain
) {
    throw new Error("Ошибка развития выносливости.");
}

// Силовая тренировка лучше развивает силу.
if (
    strengthResult.strengthGain <=
    cardioResult.strengthGain
) {
    throw new Error("Ошибка развития силы.");
}

// Силовая тренировка лучше развивает мышцы.
if (
    strengthResult.muscleMassGainKg <=
    cardioResult.muscleMassGainKg
) {
    throw new Error("Ошибка развития мышечной массы.");
}

// Единоборства должны давать заметную нагрузку.
if (
    martialResult.fatigueGenerated <=
    cardioResult.fatigueGenerated
) {
    throw new Error("Ошибка расчёта усталости.");
}

// Исходные характеристики не должны изменяться.
if (
    physical.strength !== 30 ||
    physical.endurance !== 30 ||
    physical.fitness !== 30
) {
    throw new Error("Исходные данные были изменены.");
}

// Все результаты должны быть неотрицательными.
for (const result of [
    cardioResult,
    strengthResult,
    martialResult,
]) {
    if (
        result.strengthGain < 0 ||
        result.enduranceGain < 0 ||
        result.fitnessGain < 0 ||
        result.muscleMassGainKg < 0 ||
        result.fatigueGenerated < 0
    ) {
        throw new Error("Обнаружен отрицательный результат.");
    }
}

console.log("Развитие выносливости: OK");
console.log("Развитие силы: OK");
console.log("Развитие мышечной массы: OK");
console.log("Расчёт усталости: OK");
console.log("Исходные данные не изменяются: OK");
console.log("Проверка результатов: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
