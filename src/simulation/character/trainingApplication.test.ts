import {
    applyTrainingResult,
} from "./trainingApplication";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    BodyComposition,
} from "./bodyTypes";

import type {
    TrainingResult,
} from "./trainingTypes";

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ ТРЕНИРОВОК ===");

const physical: PhysicalAttributes = {
    strength: 30,
    endurance: 40,
    fitness: 50,
};

const body: BodyComposition = {
    heightCm: 165,
    weightKg: 58,
    fatMassKg: 16,
    muscleMassKg: 23,
};

const result: TrainingResult = {
    discipline: "strength",
    intensity: "moderate",
    durationMinutes: 60,
    fatigueGenerated: 10,
    strengthGain: 2,
    enduranceGain: 1,
    fitnessGain: 0.5,
    muscleMassGainKg: 0.2,
};

const updated = applyTrainingResult(
    physical,
    body,
    result,
);

// Проверяем физические характеристики.
if (
    updated.physical.strength !== 32 ||
    updated.physical.endurance !== 41 ||
    updated.physical.fitness !== 50.5
) {
    throw new Error("Ошибка применения физических приростов.");
}

// Проверяем ограничение характеристик значением 100.
const capped = applyTrainingResult(
    {
        strength: 99,
        endurance: 99.5,
        fitness: 100,
    },
    body,
    {
        ...result,
        strengthGain: 5,
        enduranceGain: 5,
        fitnessGain: 5,
    },
);

if (
    capped.physical.strength !== 100 ||
    capped.physical.endurance !== 100 ||
    capped.physical.fitness !== 100
) {
    throw new Error("Ошибка ограничения характеристик.");
}

// Проверяем мышечную массу и общий вес.
if (
    updated.body.muscleMassKg !== 23.2 ||
    updated.body.weightKg !== 58.2
) {
    throw new Error("Ошибка увеличения мышечной массы или веса.");
}

// Жировая масса и рост не должны изменяться.
if (
    updated.body.fatMassKg !== 16 ||
    updated.body.heightCm !== 165
) {
    throw new Error("Изменились неизменяемые параметры тела.");
}

// Проверяем сохранение остаточной массы тела.
const originalResidual =
    body.weightKg -
    body.fatMassKg -
    body.muscleMassKg;

const updatedResidual =
    updated.body.weightKg -
    updated.body.fatMassKg -
    updated.body.muscleMassKg;

if (
    Math.abs(originalResidual - updatedResidual) > 0.000001
) {
    throw new Error("Изменилась остаточная масса тела.");
}

// Исходные объекты не должны изменяться.
if (
    physical.strength !== 30 ||
    physical.endurance !== 40 ||
    physical.fitness !== 50 ||
    body.weightKg !== 58 ||
    body.muscleMassKg !== 23
) {
    throw new Error("Исходные объекты были изменены.");
}

// Проверяем отклонение отрицательного прироста.
let negativeGainRejected = false;

try {
    applyTrainingResult(
        physical,
        body,
        {
            ...result,
            muscleMassGainKg: -1,
        },
    );
} catch {
    negativeGainRejected = true;
}

if (!negativeGainRejected) {
    throw new Error("Отрицательный прирост не отклонён.");
}

// Проверяем отклонение некорректного состава тела.
let invalidBodyRejected = false;

try {
    applyTrainingResult(
        physical,
        {
            ...body,
            fatMassKg: 40,
            muscleMassKg: 23,
        },
        result,
    );
} catch {
    invalidBodyRejected = true;
}

if (!invalidBodyRejected) {
    throw new Error("Некорректный состав тела не отклонён.");
}

// Проверяем корректность итогового состава тела.
if (
    updated.body.fatMassKg +
    updated.body.muscleMassKg >=
    updated.body.weightKg
) {
    throw new Error("Нарушена физическая корректность состава тела.");
}

console.log("Применение физических приростов: OK");
console.log("Ограничение характеристик до 100: OK");
console.log("Увеличение мышечной массы и веса: OK");
console.log("Сохранение жировой массы и роста: OK");
console.log("Сохранение остаточной массы тела: OK");
console.log("Исходные объекты не изменяются: OK");
console.log("Отклонение отрицательного прироста: OK");
console.log("Отклонение некорректного состава тела: OK");
console.log("Физическая корректность результата: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");