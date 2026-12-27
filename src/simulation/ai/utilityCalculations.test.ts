import {
    calculateUtilityBreakdown,
    calculateUtilityScore,
} from "./utilityCalculations";

import type {
    UtilityFactor,
} from "./utilityTypes";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ РАСЧЁТА ПОЛЕЗНОСТИ ДЕЙСТВИЙ ===");

const factors: UtilityFactor[] = [
    { id: "need", value: 90, weight: 40 },
    { id: "schedule", value: 70, weight: 20 },
    { id: "cost", value: 20, weight: 25 },
    { id: "personality", value: 80, weight: 15 },
];

const score = calculateUtilityScore(factors);

assert(
    score === 67,
    "Должна рассчитываться взвешенная оценка факторов.",
);
console.log("Взвешенная оценка: OK");

const breakdown = calculateUtilityBreakdown(factors);

assert(
    breakdown.score === 67 &&
    breakdown.totalWeight === 100 &&
    breakdown.factors.length === 4,
    "Расшифровка должна содержать итоговую оценку, общий вес и все факторы.",
);

assert(
    breakdown.factors[0].id === "need" &&
    breakdown.factors[0].contribution === 36 &&
    breakdown.factors[2].contribution === 5,
    "Вклад факторов должен рассчитываться с учётом их веса.",
);
console.log("Расшифровка вкладов факторов: OK");

const emptyBreakdown = calculateUtilityBreakdown([]);

assert(
    emptyBreakdown.score === 0 &&
    emptyBreakdown.totalWeight === 0 &&
    emptyBreakdown.factors.length === 0,
    "Пустой список должен давать пустую расшифровку с нулевой оценкой.",
);
console.log("Пустой список факторов: OK");

const zeroWeightBreakdown = calculateUtilityBreakdown([
    { id: "ignored", value: 100, weight: 0 },
]);

assert(
    zeroWeightBreakdown.score === 0 &&
    zeroWeightBreakdown.factors[0].contribution === 0,
    "Факторы с нулевым весом не должны влиять на оценку.",
);
console.log("Нулевой вес: OK");

assertThrows(
    () => calculateUtilityScore([
        { id: "invalid", value: -1, weight: 10 },
    ]),
    "Значение ниже 0 должно отклоняться.",
);

assertThrows(
    () => calculateUtilityScore([
        { id: "invalid", value: 101, weight: 10 },
    ]),
    "Значение выше 100 должно отклоняться.",
);

assertThrows(
    () => calculateUtilityScore([
        { id: "invalid", value: 50, weight: -1 },
    ]),
    "Отрицательный вес должен отклоняться.",
);

assertThrows(
    () => calculateUtilityScore([
        { id: "invalid", value: 50, weight: 101 },
    ]),
    "Вес выше 100 должен отклоняться.",
);

assertThrows(
    () => calculateUtilityScore([
        { id: "same", value: 50, weight: 10 },
        { id: "same", value: 70, weight: 20 },
    ]),
    "Повторяющиеся ID факторов должны отклоняться.",
);
console.log("Проверка некорректных факторов: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
