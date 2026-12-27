
import {
    calculateTrainingLoad,
} from "./trainingCalculations";

import type {
    TrainingSession,
} from "./trainingTypes";

console.log("=== ТЕСТЫ ТРЕНИРОВОЧНОЙ НАГРУЗКИ ===");

const light: TrainingSession = {
    discipline: "cardio",
    intensity: "light",
    durationMinutes: 60,
};

const moderate: TrainingSession = {
    discipline: "strength",
    intensity: "moderate",
    durationMinutes: 60,
};

const high: TrainingSession = {
    discipline: "martial_arts",
    intensity: "high",
    durationMinutes: 60,
};

if (calculateTrainingLoad(light) !== 0.6) {
    throw new Error("Ошибка лёгкой нагрузки.");
}

if (calculateTrainingLoad(moderate) !== 1) {
    throw new Error("Ошибка умеренной нагрузки.");
}

if (calculateTrainingLoad(high) !== 1.5) {
    throw new Error("Ошибка высокой нагрузки.");
}

const shortSession: TrainingSession = {
    discipline: "bodyweight",
    intensity: "moderate",
    durationMinutes: 30,
};

if (calculateTrainingLoad(shortSession) !== 0.5) {
    throw new Error("Ошибка расчёта короткой тренировки.");
}

let invalidDurationRejected = false;

try {
    calculateTrainingLoad({
        ...moderate,
        durationMinutes: -10,
    });
} catch {
    invalidDurationRejected = true;
}

if (!invalidDurationRejected) {
    throw new Error("Отрицательная продолжительность не отклонена.");
}

console.log("Лёгкая нагрузка: OK");
console.log("Умеренная нагрузка: OK");
console.log("Высокая нагрузка: OK");
console.log("Короткая тренировка: OK");
console.log("Проверка отрицательной продолжительности: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
