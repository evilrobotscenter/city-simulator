import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import {
    createPersonalMemoryAccessibilityRecord,
    revisePersonalMemoryAccessibilityRecord,
} from "./personalMemoryAccessibilityRecord";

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
    formedAtMinute: 120,
    importance: 75,
    emotionalValence: -40,
    emotionalIntensity: 65,
    summary: "NPC поссорился с близким другом.",
});

const initial = createPersonalMemoryAccessibilityRecord(memory, {
    id: "access-1",
    accessibility: 80,
    recordedAtMinute: 120,
});
assert(initial.accessibility === 80, "Создание начальной доступности: OK");
assert(initial.appliedChange === 0, "Начальная запись не содержит изменения: OK");
assert(initial.memoryId === memory.id, "Связь с исходным воспоминанием: OK");

const weakened = revisePersonalMemoryAccessibilityRecord(memory, initial, {
    id: "access-2",
    accessibilityChange: -15,
    recordedAtMinute: 1440,
    changeReason: "forgetting",
});
assert(weakened.accessibility === 65, "Ослабление доступности: OK");
assert(weakened.appliedChange === -15, "Фиксация фактического изменения: OK");
assert(weakened.previousRecordId === initial.id, "Связь с предыдущим состоянием: OK");

const reinforced = revisePersonalMemoryAccessibilityRecord(memory, weakened, {
    id: "access-3",
    accessibilityChange: 10,
    recordedAtMinute: 1500,
    changeReason: "recall",
});
assert(reinforced.accessibility === 75, "Повторное вспоминание укрепляет доступность: OK");
assert(reinforced.appliedChange === 10, "Фиксация укрепления доступности: OK");

const capped = revisePersonalMemoryAccessibilityRecord(memory, reinforced, {
    id: "access-4",
    accessibilityChange: 50,
    recordedAtMinute: 1560,
    changeReason: "reminder",
});
assert(capped.accessibility === 100, "Верхняя граница доступности: OK");
assert(capped.appliedChange === 25, "Фиксация изменения с учётом верхней границы: OK");

const floored = revisePersonalMemoryAccessibilityRecord(memory, initial, {
    id: "access-5",
    accessibilityChange: -100,
    recordedAtMinute: 1620,
    changeReason: "forgetting",
});
assert(floored.accessibility === 0, "Нижняя граница доступности: OK");
assert(floored.memoryId === memory.id, "Нулевая доступность не удаляет воспоминание: OK");

expectError(
    () => createPersonalMemoryAccessibilityRecord(memory, {
        id: "bad-range",
        accessibility: 101,
        recordedAtMinute: 120,
    }),
    "значение выше 100",
);
expectError(
    () => createPersonalMemoryAccessibilityRecord(memory, {
        id: "bad-time",
        accessibility: 50,
        recordedAtMinute: 119,
    }),
    "время раньше формирования воспоминания",
);
expectError(
    () => revisePersonalMemoryAccessibilityRecord(memory, initial, {
        id: "bad-change",
        accessibilityChange: Number.NaN,
        recordedAtMinute: 130,
        changeReason: "recall",
    }),
    "неконечное изменение",
);
expectError(
    () => revisePersonalMemoryAccessibilityRecord(memory, initial, {
        id: "bad-reason",
        accessibilityChange: 5,
        recordedAtMinute: 130,
        changeReason: "unknown" as never,
    }),
    "неизвестная причина",
);
expectError(
    () => revisePersonalMemoryAccessibilityRecord(memory, initial, {
        id: "bad-time-order",
        accessibilityChange: 5,
        recordedAtMinute: 119,
        changeReason: "recall",
    }),
    "нарушение хронологии",
);
expectError(
    () => revisePersonalMemoryAccessibilityRecord(memory, initial, {
        id: initial.id,
        accessibilityChange: 5,
        recordedAtMinute: 130,
        changeReason: "recall",
    }),
    "повторное использование ID",
);

assert(initial.accessibility === 80, "Предыдущая запись остаётся неизменной: OK");
assert(memory.summary === "NPC поссорился с близким другом.", "Содержание воспоминания не изменяется: OK");
assert(memory.importance === 75, "Важность воспоминания не изменяется: OK");

console.log("Создание начальной доступности: OK");
console.log("Ослабление и укрепление доступности: OK");
console.log("Ограничение диапазона 0..100: OK");
console.log("История изменений и хронология: OK");
console.log("Валидация входных данных: OK");
console.log("Сохранение исходного воспоминания: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
