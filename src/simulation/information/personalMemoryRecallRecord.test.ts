import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";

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
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const memory = createPersonalMemoryRecord({
    id: "memory-1",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-1",
    occurredAtMinute: 100,
    formedAtMinute: 120,
    importance: 70,
    emotionalValence: 40,
    emotionalIntensity: 60,
    summary: "Персонаж впервые встретился с будущим другом.",
});

const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-1",
    recalledAtMinute: 180,
    triggerType: "conversation",
    triggerSourceId: "conversation-1",
});
assert(recall.id === "recall-1", "Создание записи извлечения: OK");
assert(recall.memoryId === memory.id, "Связь с исходным воспоминанием: OK");
assert(recall.characterId === memory.characterId, "Извлечение принадлежит владельцу воспоминания: OK");
assert(recall.triggerSourceId === "conversation-1", "Сохранение источника повода: OK");

const spontaneousRecall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-2",
    recalledAtMinute: 200,
    triggerType: "sensory_cue",
});
assert(spontaneousRecall.triggerType === "sensory_cue", "Извлечение по сенсорному сигналу: OK");
assert(spontaneousRecall.triggerSourceId === undefined, "Источник повода может отсутствовать: OK");

const repeatedRecall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-3",
    recalledAtMinute: 240,
    triggerType: "deliberate_reflection",
});
assert(repeatedRecall.id !== recall.id, "Повторное извлечение создаёт отдельную запись: OK");
assert(repeatedRecall.memoryId === recall.memoryId, "Повторное извлечение ссылается на то же воспоминание: OK");

const trimmed = createPersonalMemoryRecallRecord(memory, {
    id: " recall-4 ",
    recalledAtMinute: 260,
    triggerType: "person",
    triggerSourceId: " friend-1 ",
});
assert(trimmed.id === "recall-4", "Нормализация ID записи: OK");
assert(trimmed.triggerSourceId === "friend-1", "Нормализация ID повода: OK");

expectError(
    () => createPersonalMemoryRecallRecord(memory, {
        id: " ",
        recalledAtMinute: 180,
        triggerType: "conversation",
    }),
    "пустой ID",
);
expectError(
    () => createPersonalMemoryRecallRecord(memory, {
        id: "recall-early",
        recalledAtMinute: 119,
        triggerType: "conversation",
    }),
    "извлечение раньше формирования воспоминания",
);
expectError(
    () => createPersonalMemoryRecallRecord(memory, {
        id: "recall-negative",
        recalledAtMinute: -1,
        triggerType: "conversation",
    }),
    "отрицательное время",
);
expectError(
    () => createPersonalMemoryRecallRecord(memory, {
        id: "recall-fraction",
        recalledAtMinute: 180.5,
        triggerType: "conversation",
    }),
    "дробное время",
);
expectError(
    () => createPersonalMemoryRecallRecord(memory, {
        id: "recall-invalid-trigger",
        recalledAtMinute: 180,
        triggerType: "unknown" as never,
    }),
    "неизвестный тип повода",
);
expectError(
    () => createPersonalMemoryRecallRecord(memory, {
        id: "recall-empty-source",
        recalledAtMinute: 180,
        triggerType: "conversation",
        triggerSourceId: " ",
    }),
    "пустой ID источника повода",
);

const memorySnapshot = { ...memory };
createPersonalMemoryRecallRecord(memory, {
    id: "recall-5",
    recalledAtMinute: 300,
    triggerType: "deliberate_reflection",
});
assert(
    memory.id === memorySnapshot.id &&
    memory.summary === memorySnapshot.summary &&
    memory.importance === memorySnapshot.importance &&
    memory.emotionalValence === memorySnapshot.emotionalValence &&
    memory.emotionalIntensity === memorySnapshot.emotionalIntensity,
    "Извлечение не изменяет исходное воспоминание: OK",
);

console.log("Создание записи извлечения: OK");
console.log("Связь с владельцем и воспоминанием: OK");
console.log("Типы поводов и необязательный источник: OK");
console.log("Повторное извлечение создаёт отдельную запись: OK");
console.log("Нормализация и валидация полей: OK");
console.log("Неизменность исходного воспоминания: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
