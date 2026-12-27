
import {
    calculateActivityEfficiency,
} from "./activityEfficiency";

console.log("=== ТЕСТЫ ЭФФЕКТИВНОСТИ АКТИВНОСТЕЙ ===");

function assertClose(
    actual: number,
    expected: number,
    message: string,
): void {
    if (Math.abs(actual - expected) > 0.000001) {
        throw new Error(
            `${message} Ожидалось: ${expected}, получено: ${actual}`,
        );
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

    if (!thrown) {
        throw new Error(message);
    }
}

// Проверка существующего влияния энергии.

const fullEnergy = calculateActivityEfficiency(
    "running",
    100,
);

const lowEnergy = calculateActivityEfficiency(
    "running",
    20,
);

const walking = calculateActivityEfficiency(
    "walking",
    20,
);

const resting = calculateActivityEfficiency(
    "resting",
    20,
);

assertClose(fullEnergy, 1, "Ошибка полной энергии.");
assertClose(lowEnergy, 0.8, "Ошибка эффективности бега.");
assertClose(walking, 0.93, "Ошибка эффективности ходьбы.");
assertClose(resting, 1, "Ошибка эффективности отдыха.");

console.log("Существующее влияние энергии: OK");

// Проверка физиологической усталости.

const noFatigue = calculateActivityEfficiency(
    "running",
    100,
    0,
);

const moderateFatigue = calculateActivityEfficiency(
    "running",
    100,
    50,
);

const maximumFatigue = calculateActivityEfficiency(
    "running",
    100,
    100,
);

assertClose(noFatigue, 1, "Нулевая усталость.");
assertClose(moderateFatigue, 0.925, "Умеренная усталость.");
assertClose(maximumFatigue, 0.7, "Максимальная усталость.");

console.log("Влияние физиологической усталости: OK");

// Проверка чувствительности разных активностей.

const tiredWalking = calculateActivityEfficiency(
    "walking",
    100,
    100,
);

const tiredRunning = calculateActivityEfficiency(
    "running",
    100,
    100,
);

const tiredCycling = calculateActivityEfficiency(
    "cycling",
    100,
    100,
);

assertClose(tiredWalking, 0.895, "Чувствительность ходьбы.");
assertClose(tiredRunning, 0.7, "Чувствительность бега.");
assertClose(tiredCycling, 0.82, "Чувствительность велосипеда.");

if (!(tiredRunning < tiredCycling && tiredCycling < tiredWalking)) {
    throw new Error(
        "Неверное соотношение чувствительности активностей.",
    );
}

console.log("Чувствительность ходьбы: OK");
console.log("Чувствительность бега: OK");
console.log("Чувствительность велосипеда: OK");

// Проверка независимого влияния двух факторов.

const energyOnly = calculateActivityEfficiency(
    "running",
    20,
    0,
);

const fatigueOnly = calculateActivityEfficiency(
    "running",
    100,
    100,
);

const combined = calculateActivityEfficiency(
    "running",
    20,
    100,
);

assertClose(energyOnly, 0.8, "Влияние одной энергии.");
assertClose(fatigueOnly, 0.7, "Влияние одной усталости.");
assertClose(combined, 0.56, "Совместное влияние факторов.");

console.log("Независимое влияние энергии и усталости: OK");

// Проверка отдыха.

const restingWithFatigue = calculateActivityEfficiency(
    "resting",
    100,
    100,
);

assertClose(
    restingWithFatigue,
    1,
    "Физиологическая усталость не должна снижать эффективность отдыха.",
);

console.log("Отдых не зависит от физиологической усталости: OK");

// Проверка некорректных значений.

assertThrows(
    () => calculateActivityEfficiency("walking", 100, -1),
    "Отрицательная физиологическая усталость не отклоняется.",
);

assertThrows(
    () => calculateActivityEfficiency("walking", 100, 101),
    "Усталость выше 100 не отклоняется.",
);

assertThrows(
    () => calculateActivityEfficiency("walking", 100, NaN),
    "Некорректная физиологическая усталость не отклоняется.",
);

console.log("Проверка некорректных значений: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
