
import {
    calculateTrainingEnergyCost,
} from "./trainingEnergy";

import {
    createStarterInventory,
} from "../inventory/starterInventory";

import {
    createInventory,
} from "../inventory/inventoryState";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    TrainingSession,
} from "./trainingTypes";

console.log("=== ТЕСТЫ РАСХОДА ЭНЕРГИИ НА ТРЕНИРОВКАХ ===");

const physical: PhysicalAttributes = {
    strength: 25,
    endurance: 25,
    fitness: 30,
};

const emptyInventory = createInventory("empty-character");

const starterInventory = createStarterInventory("test-character");

const lightCardio: TrainingSession = {
    discipline: "cardio",
    intensity: "light",
    durationMinutes: 30,
};

const moderateCardio: TrainingSession = {
    discipline: "cardio",
    intensity: "moderate",
    durationMinutes: 30,
};

const longCardio: TrainingSession = {
    discipline: "cardio",
    intensity: "moderate",
    durationMinutes: 60,
};

const martialArts: TrainingSession = {
    discipline: "martial_arts",
    intensity: "moderate",
    durationMinutes: 30,
};

const lightCost = calculateTrainingEnergyCost(
    lightCardio,
    physical,
    emptyInventory,
);

const moderateCost = calculateTrainingEnergyCost(
    moderateCardio,
    physical,
    emptyInventory,
);

const longCost = calculateTrainingEnergyCost(
    longCardio,
    physical,
    emptyInventory,
);

const martialArtsCost = calculateTrainingEnergyCost(
    martialArts,
    physical,
    emptyInventory,
);

// Интенсивность влияет на расход энергии.

if (moderateCost <= lightCost) {
    throw new Error(
        "Повышение интенсивности должно увеличивать расход энергии.",
    );
}

console.log("Влияние интенсивности: OK");

// Диагностика зависимости от продолжительности.

console.log("Расход за 30 минут:", moderateCost);
console.log("Расход за 60 минут:", longCost);
console.log("Ожидаемый расход:", moderateCost * 2);

// Продолжительность влияет на расход энергии.

if (Math.abs(longCost - moderateCost * 2) > 0.02) {
    throw new Error(
        "Удвоение продолжительности должно удваивать расход энергии.",
    );
}

console.log("Влияние продолжительности: OK");

// Единоборства требуют больше энергии, чем кардио.

if (martialArtsCost <= moderateCost) {
    throw new Error(
        "Единоборства должны требовать больше энергии, чем кардио.",
    );
}

console.log("Разница между направлениями: OK");

// Подготовленный персонаж расходует меньше энергии.

const trainedPhysical: PhysicalAttributes = {
    strength: 70,
    endurance: 80,
    fitness: 85,
};

const trainedCost = calculateTrainingEnergyCost(
    moderateCardio,
    trainedPhysical,
    emptyInventory,
);

if (trainedCost >= moderateCost) {
    throw new Error(
        "Подготовленный персонаж должен расходовать меньше энергии.",
    );
}

console.log("Влияние физической подготовки: OK");

// Вес инвентаря влияет на расход энергии.

const loadedCost = calculateTrainingEnergyCost(
    moderateCardio,
    physical,
    starterInventory,
);

if (loadedCost < moderateCost) {
    throw new Error(
        "Дополнительный вес инвентаря не должен уменьшать расход энергии.",
    );
}

console.log("Влияние веса инвентаря: OK");

// Результат должен быть положительным и конечным.

if (
    !Number.isFinite(moderateCost) ||
    moderateCost <= 0
) {
    throw new Error(
        "Расход энергии должен быть положительным конечным числом.",
    );
}

console.log("Корректность результата: OK");

// Проверка отрицательной продолжительности.

let negativeDurationError = false;

try {
    calculateTrainingEnergyCost(
        {
            ...moderateCardio,
            durationMinutes: -10,
        },
        physical,
        emptyInventory,
    );
} catch {
    negativeDurationError = true;
}

if (!negativeDurationError) {
    throw new Error(
        "Отрицательная продолжительность должна отклоняться.",
    );
}

console.log("Защита от отрицательной продолжительности: OK");

// Проверка некорректных физических характеристик.

let invalidPhysicalError = false;

try {
    calculateTrainingEnergyCost(
        moderateCardio,
        {
            ...physical,
            endurance: 150,
        },
        emptyInventory,
    );
} catch {
    invalidPhysicalError = true;
}

if (!invalidPhysicalError) {
    throw new Error(
        "Некорректные физические характеристики должны отклоняться.",
    );
}

console.log("Защита от некорректных характеристик: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
