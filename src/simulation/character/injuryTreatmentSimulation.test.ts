
import {
    createHealthState,
} from "./healthState";

import {
    addInjury,
} from "./healthSimulation";

import {
    createCharacter,
} from "./characterState";

import {
    addItem,
    getItemQuantity,
} from "../inventory/inventoryOperations";

import {
    treatInjury,
} from "./injuryTreatmentSimulation";

console.log("=== ТЕСТЫ ЛЕЧЕНИЯ ТРАВМ ===");

// 1. Проверка бинта.
let character = createCharacter(
    "test",
    "Тестовый персонаж",
    20,
);

let health = addInjury(
    createHealthState(),
    {
        id: "bleeding-wound",
        name: "Кровоточащая рана",
        description: "Рана на руке",
        damage: 40,
        bleeding: true,
        pain: 50,
        occurredAt: 0,
        requiresTreatment: true,
    },
);

let inventory = addItem(
    character.inventory,
    "bandage",
    1,
);

let result = treatInjury(
    health,
    inventory,
    "bleeding-wound",
    "bandage",
);

if (result.health.injuries[0].bleeding) {
    throw new Error("Бинт не остановил кровотечение.");
}

if (getItemQuantity(result.inventory, "bandage") !== 0) {
    throw new Error("Бинт не был израсходован.");
}

console.log("Бинт: OK");

// 2. Проверка антисептика.
health = addInjury(
    createHealthState(),
    {
        id: "infected-wound",
        name: "Загрязнённая рана",
        description: "Рана требует обработки",
        damage: 30,
        bleeding: false,
        pain: 30,
        occurredAt: 0,
        requiresTreatment: true,
    },
);

inventory = addItem(
    character.inventory,
    "antiseptic",
    1,
);

result = treatInjury(
    health,
    inventory,
    "infected-wound",
    "antiseptic",
);

if (result.health.injuries[0].requiresTreatment) {
    throw new Error("Антисептик не снял требование лечения.");
}

console.log("Антисептик: OK");

// 3. Проверка аптечки.
health = addInjury(
    createHealthState(),
    {
        id: "first-aid-wound",
        name: "Травма",
        description: "Болезненная рана",
        damage: 40,
        bleeding: true,
        pain: 60,
        occurredAt: 0,
        requiresTreatment: true,
    },
);

inventory = addItem(
    character.inventory,
    "first_aid_kit",
    1,
);

result = treatInjury(
    health,
    inventory,
    "first-aid-wound",
    "first_aid_kit",
);

const treatedInjury = result.health.injuries[0];

if (!treatedInjury) {
    throw new Error("Травма неожиданно исчезла.");
}

if (treatedInjury.bleeding) {
    throw new Error("Аптечка не остановила кровотечение.");
}

if (treatedInjury.pain !== 40) {
    throw new Error("Аптечка неправильно уменьшила боль.");
}

if (treatedInjury.recoveryProgress !== 10) {
    throw new Error("Аптечка не ускорила восстановление.");
}

if (getItemQuantity(result.inventory, "first_aid_kit") !== 0) {
    throw new Error("Аптечка не была израсходована.");
}

console.log("Аптечка: OK");

// 4. Проверка отсутствующего предмета.
let missingItemRejected = false;

try {
    treatInjury(
        health,
        character.inventory,
        "first-aid-wound",
        "bandage",
    );
} catch {
    missingItemRejected = true;
}

if (!missingItemRejected) {
    throw new Error("Использование отсутствующего предмета не отклонено.");
}

console.log("Отсутствующий предмет: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
