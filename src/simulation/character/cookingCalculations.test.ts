import {
    calculateCookingDuration,
} from "./cookingCalculations";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ОШИБКА: ${message}`);
    }

    console.log(`${message}: OK`);
}

console.log("=== ТЕСТЫ ПРОДОЛЖИТЕЛЬНОСТИ ГОТОВКИ ===");

const normalDuration = calculateCookingDuration(
    60,
    100,
    0,
);

assert(
    normalDuration === 60,
    "Базовая продолжительность готовки",
);

const lowEnergyDuration = calculateCookingDuration(
    60,
    20,
    0,
);

assert(
    lowEnergyDuration > normalDuration,
    "Влияние низкой энергии",
);

const fatigueDuration = calculateCookingDuration(
    60,
    100,
    100,
);

assert(
    fatigueDuration > normalDuration,
    "Влияние физиологической усталости",
);

const combinedDuration = calculateCookingDuration(
    60,
    20,
    100,
);

assert(
    combinedDuration > lowEnergyDuration &&
    combinedDuration > fatigueDuration,
    "Совместное влияние двух факторов",
);

let invalidDurationRejected = false;

try {
    calculateCookingDuration(0, 100, 0);
} catch {
    invalidDurationRejected = true;
}

assert(
    invalidDurationRejected,
    "Защита от некорректной продолжительности",
);

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");