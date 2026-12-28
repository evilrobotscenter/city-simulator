import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryRecallReinforcementRecord } from "./personalMemoryRecallReinforcement";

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
    accessibility: 40,
    recordedAtMinute: 120,
});
const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-1",
    recalledAtMinute: 150,
    triggerType: "conversation",
    triggerSourceId: "npc-2",
});
const settings = { accessibilityIncrease: 15 };

const reinforced = createPersonalMemoryRecallReinforcementRecord(
    memory, initial, recall, settings, "access-2",
);
if (reinforced === null) {
    throw new Error("Фактическое извлечение должно укреплять доступность.");
}
assert(reinforced.accessibility === 55, "Фактическое извлечение повышает доступность: OK");
assert(reinforced.appliedChange === 15, "Сохраняется фактически применённая прибавка: OK");
assert(reinforced.changeReason === "recall", "Причина изменения отмечена как извлечение: OK");
assert(reinforced.previousRecordId === initial.id, "Новая запись ссылается на предыдущую: OK");
assert(reinforced.recordedAtMinute === recall.recalledAtMinute, "Используется время извлечения: OK");

const capped = createPersonalMemoryAccessibilityRecord(memory, {
    id: "access-max",
    accessibility: 95,
    recordedAtMinute: 150,
});
const cappedRecall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-max",
    recalledAtMinute: 180,
    triggerType: "deliberate_reflection",
});
const cappedResult = createPersonalMemoryRecallReinforcementRecord(
    memory, capped, cappedRecall, settings, "access-max-next",
);
if (cappedResult === null) {
    throw new Error("Частичное укрепление до верхней границы должно создать запись.");
}
assert(cappedResult.accessibility === 100, "Укрепление ограничивается значением 100: OK");
assert(cappedResult.appliedChange === 5, "Фиксируется фактическая прибавка после ограничения: OK");

const alreadyMax = createPersonalMemoryAccessibilityRecord(memory, {
    id: "access-already-max",
    accessibility: 100,
    recordedAtMinute: 150,
});
const noChange = createPersonalMemoryRecallReinforcementRecord(
    memory, alreadyMax, cappedRecall, settings, "access-no-change",
);
assert(noChange === null, "При максимальной доступности лишняя запись не создаётся: OK");

expectError(
    () => createPersonalMemoryRecallReinforcementRecord(
        memory, initial,
        { ...recall, memoryId: "another-memory" },
        settings, "bad-memory",
    ),
    "несоответствие воспоминания",
);
expectError(
    () => createPersonalMemoryRecallReinforcementRecord(
        memory, initial,
        { ...recall, characterId: "another-npc" },
        settings, "bad-owner",
    ),
    "несоответствие владельца",
);
expectError(
    () => createPersonalMemoryRecallReinforcementRecord(
        memory, initial,
        { ...recall, recalledAtMinute: 119 },
        settings, "bad-time",
    ),
    "извлечение раньше формирования воспоминания",
);
const laterRecord = { ...reinforced, recordedAtMinute: 151 };
expectError(
    () => createPersonalMemoryRecallReinforcementRecord(
        memory, laterRecord, recall, settings, "bad-order",
    ),
    "извлечение раньше последней записи доступности",
);
expectError(
    () => createPersonalMemoryRecallReinforcementRecord(
        memory, initial, recall, { accessibilityIncrease: 0 }, "bad-increase",
    ),
    "нулевая прибавка",
);
expectError(
    () => createPersonalMemoryRecallReinforcementRecord(
        memory, initial, recall, settings, " ",
    ),
    "пустой ID записи",
);

assert(initial.accessibility === 40, "Предыдущая доступность остаётся неизменной: OK");
assert(memory.summary === "NPC поссорился с близким другом.", "Содержание воспоминания не изменяется: OK");
assert(recall.id === "recall-1", "Запись извлечения остаётся неизменной: OK");

console.log("Укрепление после фактического извлечения: OK");
console.log("Ограничение верхней границы и отсутствие пустых изменений: OK");
console.log("Причина, время и цепочка истории: OK");
console.log("Валидация воспоминания, владельца и хронологии: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
