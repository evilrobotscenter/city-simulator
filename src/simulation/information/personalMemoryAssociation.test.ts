import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryAssociationRecord } from "./personalMemoryAssociation";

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
    id: "memory-date",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-first-date",
    occurredAtMinute: 100,
    formedAtMinute: 120,
    importance: 80,
    emotionalValence: 75,
    emotionalIntensity: 85,
    summary: "Первое свидание в небольшом кафе.",
});

const association = createPersonalMemoryAssociationRecord(memory, {
    id: "association-cafe",
    cueType: "location",
    cueId: "location-cafe-1",
    strength: 70,
    sourceType: "life_event",
    sourceId: "event-first-date",
    formedAtMinute: 120,
});

assert(association.memoryId === memory.id, "Ассоциация связана с воспоминанием: OK");
assert(association.characterId === memory.characterId, "Ассоциация принадлежит владельцу воспоминания: OK");
assert(association.cueType === "location", "Тип стимула сохраняется: OK");
assert(association.cueId === "location-cafe-1", "ID стимула сохраняется: OK");
assert(association.strength === 70, "Сила ассоциации сохраняется: OK");
assert(association.sourceType === "life_event", "Источник формирования сохраняется: OK");
assert(association.formedAtMinute === 120, "Время формирования сохраняется: OK");

const sensoryAssociation = createPersonalMemoryAssociationRecord(memory, {
    id: "association-coffee-smell",
    cueType: "sensory_cue",
    cueId: "smell:fresh-coffee",
    strength: 45,
    sourceType: "perception",
    sourceId: "perception-coffee-smell",
    formedAtMinute: 130,
});
assert(sensoryAssociation.cueType === "sensory_cue", "Сенсорный стимул поддерживается: OK");

const topicAssociation = createPersonalMemoryAssociationRecord(memory, {
    id: "association-topic",
    cueType: "conversation_topic",
    cueId: "topic:university",
    strength: 30,
    sourceType: "conversation",
    sourceId: "conversation-1",
    formedAtMinute: 140,
});
assert(topicAssociation.cueType === "conversation_topic", "Тема разговора поддерживается: OK");

expectError(
    () => createPersonalMemoryAssociationRecord(memory, {
        id: " ",
        cueType: "person",
        cueId: "npc-2",
        strength: 50,
        sourceType: "life_event",
        sourceId: "event-1",
        formedAtMinute: 120,
    }),
    "пустой ID ассоциации",
);
expectError(
    () => createPersonalMemoryAssociationRecord(memory, {
        id: "bad-cue",
        cueType: "person",
        cueId: " ",
        strength: 50,
        sourceType: "life_event",
        sourceId: "event-1",
        formedAtMinute: 120,
    }),
    "пустой ID стимула",
);
expectError(
    () => createPersonalMemoryAssociationRecord(memory, {
        id: "bad-strength",
        cueType: "person",
        cueId: "npc-2",
        strength: 101,
        sourceType: "life_event",
        sourceId: "event-1",
        formedAtMinute: 120,
    }),
    "сила выше 100",
);
expectError(
    () => createPersonalMemoryAssociationRecord(memory, {
        id: "bad-time",
        cueType: "person",
        cueId: "npc-2",
        strength: 50,
        sourceType: "life_event",
        sourceId: "event-1",
        formedAtMinute: 119,
    }),
    "ассоциация раньше формирования воспоминания",
);
expectError(
    () => createPersonalMemoryAssociationRecord(memory, {
        id: "bad-cue-type",
        cueType: "unknown" as never,
        cueId: "npc-2",
        strength: 50,
        sourceType: "life_event",
        sourceId: "event-1",
        formedAtMinute: 120,
    }),
    "неизвестный тип стимула",
);
expectError(
    () => createPersonalMemoryAssociationRecord(memory, {
        id: "bad-source-type",
        cueType: "person",
        cueId: "npc-2",
        strength: 50,
        sourceType: "unknown" as never,
        sourceId: "event-1",
        formedAtMinute: 120,
    }),
    "неизвестный источник формирования",
);

assert(memory.summary === "Первое свидание в небольшом кафе.", "Исходное воспоминание не изменяется: OK");
assert(memory.importance === 80, "Характеристики воспоминания не изменяются: OK");

console.log("Создание связи воспоминания со стимулом: OK");
console.log("Поддержка сенсорных стимулов и тем разговоров: OK");
console.log("Сохранение силы и происхождения ассоциации: OK");
console.log("Валидация ID, типа, силы и хронологии: OK");
console.log("Неизменность исходного воспоминания: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
