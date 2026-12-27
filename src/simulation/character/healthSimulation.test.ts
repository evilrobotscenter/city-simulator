
import {
    createHealthState,
} from "./healthState";

import {
    addInjury,
    removeInjury,
    calculateTotalPain,
} from "./healthSimulation";

import {
    addIllness,
    removeIllness,
} from "./illnessSimulation";

console.log("=== ТЕСТЫ СИСТЕМЫ ЗДОРОВЬЯ ===");

// 1. Начальное состояние
const initialHealth = createHealthState();

if (initialHealth.status !== "healthy") {
    throw new Error("Начальное состояние здоровья должно быть healthy.");
}

console.log("Начальное состояние: OK");

// 2. Добавление лёгкой травмы
const lightInjury = addInjury(
    initialHealth,
    {
        id: "light-test",
        name: "Синяк",
        description: "Небольшой синяк",
        damage: 10,
        bleeding: false,
        pain: 5,
        occurredAt: 100,
        requiresTreatment: false,
    },
);

if (lightInjury.status !== "injured") {
    throw new Error("Лёгкая травма не определена.");
}

if (lightInjury.injuries.length !== 1) {
    throw new Error("Лёгкая травма не добавлена.");
}

console.log("Лёгкая травма: OK");

// 3. Добавление тяжёлой травмы
const severeInjury = addInjury(
    initialHealth,
    {
        id: "severe-test",
        name: "Глубокая рана",
        description: "Тяжёлая рана",
        damage: 60,
        bleeding: true,
        pain: 70,
        occurredAt: 100,
        requiresTreatment: true,
    },
);

if (severeInjury.injuries[0].severity !== "severe") {
    throw new Error("Тяжесть травмы определена неправильно.");
}

console.log("Тяжёлая травма: OK");

// 4. Расчёт боли
const totalPain = calculateTotalPain(severeInjury);

if (totalPain !== 70) {
    throw new Error(`Неверный расчёт боли: ${totalPain}`);
}

console.log("Расчёт боли: OK");

// 5. Добавление заболевания
const illnessHealth = addIllness(
    initialHealth,
    {
        id: "illness-test",
        name: "Простуда",
        description: "Лёгкое заболевание",
        severityValue: 15,
        contractedAt: 100,
        contagious: true,
        recoveryProgress: 0,
        requiresTreatment: false,
    },
);

if (illnessHealth.status !== "ill") {
    throw new Error("Заболевание не определено.");
}

if (illnessHealth.illnesses.length !== 1) {
    throw new Error("Заболевание не добавлено.");
}

console.log("Добавление заболевания: OK");

// 6. Удаление травмы
const removedInjury = removeInjury(
    lightInjury,
    "light-test",
);

if (removedInjury.injuries.length !== 0) {
    throw new Error("Травма не была удалена.");
}

if (removedInjury.status !== "healthy") {
    throw new Error("Статус здоровья после удаления травмы неверный.");
}

console.log("Удаление травмы: OK");

// 7. Удаление заболевания
const removedIllness = removeIllness(
    illnessHealth,
    "illness-test",
);

if (removedIllness.illnesses.length !== 0) {
    throw new Error("Заболевание не было удалено.");
}

if (removedIllness.status !== "healthy") {
    throw new Error("Статус здоровья после удаления заболевания неверный.");
}

console.log("Удаление заболевания: OK");

// 8. Проверка критического состояния
const criticalHealth = addInjury(
    createHealthState(),
    {
        id: "critical-test",
        name: "Критическая травма",
        description: "Тяжёлое повреждение",
        damage: 90,
        bleeding: true,
        pain: 90,
        occurredAt: 100,
        requiresTreatment: true,
    },
);

if (criticalHealth.status !== "critical") {
    throw new Error("Критическое состояние не определено.");
}

console.log("Критическое состояние: OK");

// 9. Сочетание критической травмы и заболевания
const mixedHealth = addIllness(
    criticalHealth,
    {
        id: "mixed-illness",
        name: "Тестовая болезнь",
        description: "Тестовое заболевание",
        severityValue: 30,
        contractedAt: 100,
        contagious: false,
        recoveryProgress: 0,
        requiresTreatment: false,
    },
);

if (mixedHealth.status !== "critical") {
    throw new Error("Критический статус потерян после добавления болезни.");
}

console.log("Сочетание травмы и болезни: OK");

// 10. Удаление заболевания при критической травме
const afterIllnessRemoval = removeIllness(
    mixedHealth,
    "mixed-illness",
);

if (afterIllnessRemoval.status !== "critical") {
    throw new Error("Критический статус потерян после удаления болезни.");
}

console.log("Сохранение критического статуса: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
