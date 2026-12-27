
import {
    calculateTrainingGainMultiplier,
    calculateTrainingAttributeGain,
    applyTrainingAttributeGain,
} from "./trainingProgression";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

console.log("=== ТЕСТЫ ПРОГРЕССИИ ТРЕНИРОВОК ===");

// Новичок развивается быстрее подготовленного персонажа.
const beginnerMultiplier =
    calculateTrainingGainMultiplier(20);

const advancedMultiplier =
    calculateTrainingGainMultiplier(80);

if (beginnerMultiplier <= advancedMultiplier) {
    throw new Error("Новичок не получает больший коэффициент роста.");
}

// Проверка минимального коэффициента.
if (calculateTrainingGainMultiplier(100) !== 0.2) {
    throw new Error("Ошибка минимального коэффициента роста.");
}

// Проверка расчёта прироста.
const beginnerGain =
    calculateTrainingAttributeGain(20, 1);

const advancedGain =
    calculateTrainingAttributeGain(80, 1);

if (beginnerGain <= advancedGain) {
    throw new Error("Ошибка разницы прироста.");
}

// Проверка применения прироста.
const attributes: PhysicalAttributes = {
    strength: 50,
    endurance: 40,
    fitness: 30,
};

const updated = applyTrainingAttributeGain(
    attributes,
    "strength",
    5,
);

if (updated.strength !== 55) {
    throw new Error("Ошибка применения прироста.");
}

if (attributes.strength !== 50) {
    throw new Error("Исходные характеристики были изменены.");
}

// Проверка ограничения максимального значения.
const capped = applyTrainingAttributeGain(
    attributes,
    "strength",
    100,
);

if (capped.strength !== 100) {
    throw new Error("Характеристика превысила максимум.");
}

// Проверка некорректной нагрузки.
let invalidLoadRejected = false;

try {
    calculateTrainingAttributeGain(50, -1);
} catch {
    invalidLoadRejected = true;
}

if (!invalidLoadRejected) {
    throw new Error("Отрицательная нагрузка не отклонена.");
}

console.log("Разница прогрессии новичка и опытного: OK");
console.log("Минимальный коэффициент роста: OK");
console.log("Расчёт прироста: OK");
console.log("Применение прироста: OK");
console.log("Исходные характеристики не изменяются: OK");
console.log("Ограничение значения до 100: OK");
console.log("Отрицательная нагрузка отклоняется: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
