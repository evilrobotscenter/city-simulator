import {
    createCharacter,
} from "./characterState";

import {
    advanceCharacterStateSegment,
} from "./characterTimeSimulation";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function expectError(
    action: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ОБНОВЛЕНИЯ СОСТОЯНИЯ ПЕРСОНАЖА ЗА ВРЕМЯ ===");

const initial = createCharacter(
    "time_test_npc",
    "Тестовый NPC",
    25,
);

const restingCharacter = {
    ...initial,
    currentActivity: "resting" as const,
    physicalFatigue: 10,
    needs: {
        ...initial.needs,
        needs: {
            ...initial.needs.needs,
            energy: 50,
        },
    },
};

const advanced = advanceCharacterStateSegment(
    restingCharacter,
    60,
    60,
);

assert(
    advanced.needs.lastUpdatedMinute === 60,
    "Время последнего обновления потребностей должно измениться.",
);

assert(
    advanced.needs.needs.hunger === 84.2,
    "Голод должен уменьшиться за прошедший час.",
);

assert(
    advanced.needs.needs.thirst === 88.8,
    "Жажда должна уменьшиться за прошедший час.",
);

assert(
    advanced.needs.needs.hygiene === 94.85,
    "Гигиена должна уменьшиться за прошедший час.",
);

assert(
    advanced.needs.needs.energy > 50,
    "Отдых должен восстанавливать обычную энергию с учётом веса инвентаря.",
);

assert(
    advanced.physicalFatigue === 8,
    "Отдых должен отдельно восстанавливать физиологическую усталость.",
);

assert(
    advanced.nutrition.dailyElapsedMinutes === 60,
    "Длительность отрезка должна учитываться в суточной физиологии.",
);

console.log("Обновление потребностей и физиологии NPC: OK");

const beforeMidnight = {
    ...initial,
    needs: {
        ...initial.needs,
        lastUpdatedMinute: 1380,
    },
    nutrition: {
        ...initial.nutrition,
        dailyCalorieIntake: 2000,
        dailyElapsedMinutes: 1380,
    },
};

const afterMidnight = advanceCharacterStateSegment(
    beforeMidnight,
    60,
    1440,
    true,
);

assert(
    afterMidnight.nutrition.dailyElapsedMinutes === 0,
    "На границе суток счётчик дневного времени должен сбрасываться.",
);

assert(
    afterMidnight.nutrition.dailyCalorieIntake === 0,
    "На границе суток дневное потребление калорий должно закрываться.",
);

console.log("Обработка границы суток: OK");

expectError(
    () => advanceCharacterStateSegment(
        initial,
        -1,
        0,
    ),
    "Отрицательная продолжительность должна отклоняться.",
);

expectError(
    () => advanceCharacterStateSegment(
        initial,
        60,
        60,
        false,
        -1,
    ),
    "Отрицательный коэффициент восстановления должен отклоняться.",
);

console.log("Проверка некорректных параметров: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
