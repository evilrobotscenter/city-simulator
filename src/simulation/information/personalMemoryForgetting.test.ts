import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";
import { calculatePersonalMemoryForgetting } from "./personalMemoryForgetting";
import type { PersonalMemoryForgettingSettings } from "./personalMemoryForgetting";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try {
        action();
    } catch {
        thrown = true;
    }
    if (!thrown) throw new Error("Ожидалась ошибка: " + label);
}

const memory = createPersonalMemoryRecord({
    id: "memory-1",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-1",
    occurredAtMinute: 100,
    formedAtMinute: 100,
    importance: 50,
    emotionalValence: -30,
    emotionalIntensity: 50,
    summary: "Важный разговор с другом.",
});
const initial = createPersonalMemoryAccessibilityRecord(memory, {
    id: "access-1",
    accessibility: 80,
    recordedAtMinute: 100,
});
const settings: PersonalMemoryForgettingSettings = {
    baseHalfLifeMinutes: 100,
    importanceRetentionFactor: 1,
    emotionalIntensityRetentionFactor: 1,
    individualRetentionMultiplier: 1,
};

const afterHalfLife = calculatePersonalMemoryForgetting(memory, initial, 200, settings);
assert(afterHalfLife.elapsedMinutes === 100, "Расчёт прошедшего времени: OK");
assert(afterHalfLife.effectiveHalfLifeMinutes === 200, "Расчёт эффективного периода полуснижения: OK");
assert(Math.abs(afterHalfLife.accessibility - 80 * Math.pow(2, -0.5)) < 1e-10, "Экспоненциальное снижение доступности: OK");

const noElapsedTime = calculatePersonalMemoryForgetting(memory, initial, 100, settings);
assert(noElapsedTime.accessibility === initial.accessibility, "Без прошедшего времени доступность не меняется: OK");

const moreImportant = createPersonalMemoryRecord({
    ...memory,
    id: "memory-important",
    importance: 100,
});
const importantResult = calculatePersonalMemoryForgetting(moreImportant, {
    ...initial,
    memoryId: moreImportant.id,
}, 200, settings);
assert(
    importantResult.accessibility > afterHalfLife.accessibility,
    "Высокая важность замедляет забывание: OK",
);

const lessEmotional = createPersonalMemoryRecord({
    ...memory,
    id: "memory-calm",
    emotionalIntensity: 0,
});
const calmResult = calculatePersonalMemoryForgetting(lessEmotional, {
    ...initial,
    memoryId: lessEmotional.id,
}, 200, settings);
assert(
    calmResult.accessibility < afterHalfLife.accessibility,
    "Меньшая эмоциональная интенсивность ускоряет забывание при прочих равных: OK",
);

const strongerRetention = calculatePersonalMemoryForgetting(memory, initial, 200, {
    ...settings,
    individualRetentionMultiplier: 2,
});
assert(
    strongerRetention.accessibility > afterHalfLife.accessibility,
    "Индивидуальный множитель может замедлять забывание: OK",
);

expectError(
    () => calculatePersonalMemoryForgetting(memory, initial, 99, settings),
    "текущее время раньше предыдущей записи",
);
expectError(
    () => calculatePersonalMemoryForgetting(memory, initial, 200, {
        ...settings,
        baseHalfLifeMinutes: 0,
    }),
    "нулевой базовый период",
);
expectError(
    () => calculatePersonalMemoryForgetting(memory, initial, 200, {
        ...settings,
        importanceRetentionFactor: -1,
    }),
    "отрицательный коэффициент важности",
);
expectError(
    () => calculatePersonalMemoryForgetting(memory, {
        ...initial,
        characterId: "npc-2",
    }, 200, settings),
    "запись другого NPC",
);

assert(memory.importance === 50, "Расчёт не изменяет воспоминание: OK");
assert(initial.accessibility === 80, "Расчёт не изменяет исходную доступность: OK");

console.log("Расчёт времени и эффективного периода: OK");
console.log("Экспоненциальное снижение доступности: OK");
console.log("Влияние важности и эмоциональной интенсивности: OK");
console.log("Индивидуальный множитель: OK");
console.log("Валидация настроек и хронологии: OK");
console.log("Неизменность исходных записей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
