import {
    calculateFatigue,
} from "./fatigueCalculations";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

console.log("=== ТЕСТЫ СИСТЕМЫ УСТАЛОСТИ ===");

assert(
    calculateFatigue(100).level === "energetic",
    "100 энергии: ожидалась бодрость.",
);

assert(
    calculateFatigue(80).level === "energetic",
    "80 энергии: ожидалась бодрость.",
);

assert(
    calculateFatigue(60).level === "normal",
    "60 энергии: ожидалось нормальное состояние.",
);

assert(
    calculateFatigue(40).level === "tired",
    "40 энергии: ожидалось утомление.",
);

assert(
    calculateFatigue(20).level === "very_tired",
    "20 энергии: ожидалась сильная усталость.",
);

assert(
    calculateFatigue(1).level === "exhausted",
    "1 энергия: ожидалось истощение.",
);

assert(
    calculateFatigue(0).level === "collapsed",
    "0 энергии: ожидалось полное истощение.",
);

assert(
    calculateFatigue(100).activityMultiplier >
    calculateFatigue(20).activityMultiplier,
    "При сильной усталости эффективность должна снижаться.",
);

console.log("Проверка уровней усталости: OK");
console.log("Проверка граничных значений: OK");
console.log("Проверка коэффициентов эффективности: OK");

let invalidValuesRejected = true;

for (const value of [-1, 101, NaN, Infinity]) {
    try {
        calculateFatigue(value);
        invalidValuesRejected = false;
    } catch {
        // Некорректное значение правильно отклонено.
    }
}

assert(
    invalidValuesRejected,
    "Некорректные значения энергии должны отклоняться.",
);

console.log("Проверка некорректных значений: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");