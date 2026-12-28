import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";
import { createPersonalMemoryForgettingRecord } from "./personalMemoryForgettingPersistence";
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
    occurredAtMinute: 0,
    formedAtMinute: 0,
    importance: 0,
    emotionalValence: 0,
    emotionalIntensity: 0,
    summary: "Обычный разговор.",
});
const initial = createPersonalMemoryAccessibilityRecord(memory, {
    id: "access-1",
    accessibility: 100,
    recordedAtMinute: 0,
});
const forgettingSettings: PersonalMemoryForgettingSettings = {
    baseHalfLifeMinutes: 100,
    importanceRetentionFactor: 0,
    emotionalIntensityRetentionFactor: 0,
    individualRetentionMultiplier: 1,
};
const persistenceSettings = { minimumAccessibilityChange: 5 };

const belowThreshold = createPersonalMemoryForgettingRecord(
    memory, initial, 1, forgettingSettings, persistenceSettings, "access-below",
);
assert(belowThreshold === null, "Незначительное изменение не создаёт запись: OK");

const significant = createPersonalMemoryForgettingRecord(
    memory, initial, 10, forgettingSettings, persistenceSettings, "access-2",
);
if (significant === null) {
    throw new Error("Значимое изменение должно создавать запись.");
}
assert(significant.changeReason === "forgetting", "Причина записи отмечена как забывание: OK");
assert(significant.previousRecordId === initial.id, "Новая запись ссылается на предыдущую: OK");
assert(significant.recordedAtMinute === 10, "Время новой записи сохраняется: OK");
assert(significant.accessibility < initial.accessibility, "Естественное забывание снижает доступность: OK");

const stillBelowFromOriginal = createPersonalMemoryForgettingRecord(
    memory, initial, 1, forgettingSettings, persistenceSettings, "unused",
);
assert(stillBelowFromOriginal === null, "Повторный расчёт от исходной записи не накапливает округление: OK");

const atSameMinute = createPersonalMemoryForgettingRecord(
    memory, initial, 0, forgettingSettings, persistenceSettings, "access-same",
);
assert(atSameMinute === null, "Без прошедшего времени новая запись не создаётся: OK");

expectError(
    () => createPersonalMemoryForgettingRecord(
        memory, initial, 10, forgettingSettings,
        { minimumAccessibilityChange: 0 }, "invalid",
    ),
    "нулевой порог фиксации",
);
expectError(
    () => createPersonalMemoryForgettingRecord(
        memory, initial, 10, forgettingSettings,
        persistenceSettings, " ",
    ),
    "пустой ID новой записи",
);

assert(initial.accessibility === 100, "Исходная запись не изменяется: OK");
assert(initial.recordedAtMinute === 0, "Время исходной записи не изменяется: OK");

console.log("Фильтрация незначительных изменений: OK");
console.log("Создание записи при достижении порога: OK");
console.log("Сохранение причины и связи с предыдущей записью: OK");
console.log("Отсутствие повторной записи без изменения: OK");
console.log("Валидация порога и ID: OK");
console.log("Неизменность исходной записи: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
