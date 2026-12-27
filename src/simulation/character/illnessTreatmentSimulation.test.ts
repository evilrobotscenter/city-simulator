
import {
    createHealthState,
} from "./healthState";

import {
    addIllness,
} from "./illnessSimulation";

import {
    treatIllness,
} from "./illnessTreatmentSimulation";

import {
    createStarterInventory,
} from "../inventory/starterInventory";

console.log("=== ТЕСТЫ ЛЕЧЕНИЯ ЗАБОЛЕВАНИЙ ===");

// Создаём начальное состояние.
let health = createHealthState();

health = addIllness(health, {
    id: "test-infection",
    name: "Инфекция",
    description: "Тестовое заболевание",
    severityValue: 40,
    contractedAt: 0,
    contagious: true,
    recoveryProgress: 0,
    requiresTreatment: true,
});

let inventory = createStarterInventory("test-character");

// Добавляем антисептик.
inventory = {
    ...inventory,
    items: [
        ...inventory.items,
        {
            itemId: "antiseptic",
            quantity: 1,
        },
    ],
};

// Применяем лечение.
const result = treatIllness(
    health,
    inventory,
    "test-infection",
    "antiseptic",
);

const treatedIllness = result.health.illnesses.find(
    (item) => item.id === "test-infection",
);

if (!treatedIllness) {
    throw new Error("Заболевание неожиданно исчезло.");
}

if (treatedIllness.recoveryProgress !== 5) {
    throw new Error("Неверный прогресс восстановления.");
}

console.log("Прогресс восстановления: OK");

if (treatedIllness.requiresTreatment) {
    throw new Error("Необходимость лечения не снята.");
}

console.log("Снятие необходимости лечения: OK");

// Проверяем расход антисептика.
const remainingAntiseptic = result.inventory.items
    .filter((item) => item.itemId === "antiseptic")
    .reduce((total, item) => total + item.quantity, 0);

if (remainingAntiseptic !== 0) {
    throw new Error("Антисептик не был израсходован.");
}

console.log("Расход антисептика: OK");

// Проверяем независимость травм.
if (result.health.injuries.length !== 0) {
    throw new Error("Лечение заболевания изменило травмы.");
}

console.log("Независимость травм: OK");

// Проверяем отсутствие медицинского предмета.
let missingItemError = false;

try {
    treatIllness(
        health,
        createStarterInventory("empty-character"),
        "test-infection",
        "antiseptic",
    );
} catch {
    missingItemError = true;
}

if (!missingItemError) {
    throw new Error("Отсутствующий предмет не был отклонён.");
}

console.log("Проверка отсутствующего предмета: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
