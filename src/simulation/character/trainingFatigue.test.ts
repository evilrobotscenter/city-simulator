import {
    calculateTrainingFatigue,
    calculateTrainingFatigueResistance,
} from "./trainingFatigue";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    TrainingSession,
} from "./trainingTypes";

console.log("=== ТЕСТЫ УСТАЛОСТИ ОТ ТРЕНИРОВОК ===");

const beginner: PhysicalAttributes = {
    strength: 20,
    endurance: 20,
    fitness: 20,
};

const trained: PhysicalAttributes = {
    strength: 50,
    endurance: 80,
    fitness: 80,
};

const moderateCardio: TrainingSession = {
    discipline: "cardio",
    intensity: "moderate",
    durationMinutes: 60,
};

const lightCardio: TrainingSession = {
    ...moderateCardio,
    intensity: "light",
};

const highCardio: TrainingSession = {
    ...moderateCardio,
    intensity: "high",
};

const strengthTraining: TrainingSession = {
    ...moderateCardio,
    discipline: "strength",
};

const martialArts: TrainingSession = {
    ...moderateCardio,
    discipline: "martial_arts",
};

// Более высокая интенсивность должна давать больше усталости.
const lightFatigue = calculateTrainingFatigue(
    lightCardio,
    beginner,
);

const moderateFatigue = calculateTrainingFatigue(
    moderateCardio,
    beginner,
);

const highFatigue = calculateTrainingFatigue(
    highCardio,
    beginner,
);

if (
    lightFatigue >= moderateFatigue ||
    moderateFatigue >= highFatigue
) {
    throw new Error("Ошибка влияния интенсивности.");
}

// Более длительная тренировка должна утомлять сильнее.
const shortFatigue = calculateTrainingFatigue(
    {
        ...moderateCardio,
        durationMinutes: 30,
    },
    beginner,
);

if (shortFatigue >= moderateFatigue) {
    throw new Error("Ошибка влияния продолжительности.");
}

// Единоборства должны утомлять сильнее кардио.
const martialFatigue = calculateTrainingFatigue(
    martialArts,
    beginner,
);

if (martialFatigue <= moderateFatigue) {
    throw new Error("Ошибка усталости от единоборств.");
}

// Силовая тренировка должна утомлять сильнее кардио.
const strengthFatigue = calculateTrainingFatigue(
    strengthTraining,
    beginner,
);

if (strengthFatigue <= moderateFatigue) {
    throw new Error("Ошибка усталости от силовой тренировки.");
}

// Подготовленный персонаж должен уставать меньше новичка.
const trainedFatigue = calculateTrainingFatigue(
    moderateCardio,
    trained,
);

if (trainedFatigue >= moderateFatigue) {
    throw new Error("Ошибка влияния физической подготовки.");
}

// Проверяем сопротивляемость усталости.
const beginnerResistance =
    calculateTrainingFatigueResistance(beginner);

const trainedResistance =
    calculateTrainingFatigueResistance(trained);

if (trainedResistance >= beginnerResistance) {
    throw new Error("Ошибка расчёта сопротивляемости.");
}

// Результаты не должны быть отрицательными.
for (const fatigue of [
    lightFatigue,
    moderateFatigue,
    highFatigue,
    shortFatigue,
    martialFatigue,
    strengthFatigue,
    trainedFatigue,
]) {
    if (!Number.isFinite(fatigue) || fatigue < 0) {
        throw new Error("Некорректное значение усталости.");
    }
}

// Некорректные физические характеристики должны отклоняться.
let invalidPhysicalRejected = false;

try {
    calculateTrainingFatigue(
        moderateCardio,
        {
            ...beginner,
            endurance: 150,
        },
    );
} catch {
    invalidPhysicalRejected = true;
}

if (!invalidPhysicalRejected) {
    throw new Error("Некорректные характеристики не отклонены.");
}

console.log("Влияние интенсивности: OK");
console.log("Влияние продолжительности: OK");
console.log("Усталость от единоборств: OK");
console.log("Усталость от силовой тренировки: OK");
console.log("Влияние физической подготовки: OK");
console.log("Расчёт сопротивляемости усталости: OK");
console.log("Проверка корректности результатов: OK");
console.log("Отклонение некорректных характеристик: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");