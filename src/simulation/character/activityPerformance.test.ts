import {
    calculateActivityDuration,
} from "./activityPerformance";

console.log("=== ТЕСТЫ ПРОИЗВОДИТЕЛЬНОСТИ АКТИВНОСТЕЙ ===");

function expectError(
    callback: () => number,
    description: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    if (!thrown) {
        throw new Error(description);
    }
}

if (calculateActivityDuration("running", 0, 100) !== 0) {
    throw new Error("Нулевая продолжительность должна оставаться нулевой.");
}

expectError(
    () => calculateActivityDuration("running", -10, 100),
    "Отрицательная продолжительность не отклонена.",
);

expectError(
    () => calculateActivityDuration("running", 60, -1),
    "Отрицательная энергия не отклонена.",
);

const exhaustedRunning = calculateActivityDuration(
    "running",
    60,
    0,
);

if (exhaustedRunning !== 200) {
    throw new Error("Ошибка расчёта при полном истощении.");
}

console.log("Нулевая продолжительность: OK");
console.log("Отрицательная продолжительность отклоняется: OK");
console.log("Отрицательная энергия отклоняется: OK");
console.log("Полное истощение: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");