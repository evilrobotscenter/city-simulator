import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryAssociationRecord } from "./personalMemoryAssociation";
import { createPersonalMemoryAccessibilityRecord, revisePersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";
import { findPersonalMemoryRecallCandidates } from "./personalMemoryRecallCandidates";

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

function makeMemory(id: string, characterId = "npc-1", formedAtMinute = 100) {
    return createPersonalMemoryRecord({
        id,
        characterId,
        sourceType: "life_event",
        sourceId: "event-" + id,
        occurredAtMinute: formedAtMinute - 10,
        formedAtMinute,
        importance: 60,
        emotionalValence: 40,
        emotionalIntensity: 70,
        summary: "Воспоминание " + id,
    });
}

const memoryA = makeMemory("memory-a");
const memoryB = makeMemory("memory-b");
const memoryC = makeMemory("memory-c");
const otherNpcMemory = makeMemory("memory-other", "npc-2");
const memories = [memoryA, memoryB, memoryC, otherNpcMemory];

const associationA = createPersonalMemoryAssociationRecord(memoryA, {
    id: "assoc-a",
    cueType: "location",
    cueId: "cafe",
    strength: 90,
    sourceType: "life_event",
    sourceId: "event-a",
    formedAtMinute: 110,
});
const associationB = createPersonalMemoryAssociationRecord(memoryB, {
    id: "assoc-b",
    cueType: "location",
    cueId: "cafe",
    strength: 70,
    sourceType: "perception",
    sourceId: "perception-b",
    formedAtMinute: 120,
});
const associationC = createPersonalMemoryAssociationRecord(memoryC, {
    id: "assoc-c",
    cueType: "location",
    cueId: "cafe",
    strength: 100,
    sourceType: "life_event",
    sourceId: "event-c",
    formedAtMinute: 130,
});
const associationOtherNpc = createPersonalMemoryAssociationRecord(otherNpcMemory, {
    id: "assoc-other",
    cueType: "location",
    cueId: "cafe",
    strength: 100,
    sourceType: "life_event",
    sourceId: "event-other",
    formedAtMinute: 130,
});

const initialA = createPersonalMemoryAccessibilityRecord(memoryA, {
    id: "access-a-1",
    accessibility: 80,
    recordedAtMinute: 100,
});
const initialB = createPersonalMemoryAccessibilityRecord(memoryB, {
    id: "access-b-1",
    accessibility: 50,
    recordedAtMinute: 100,
});
const initialC = createPersonalMemoryAccessibilityRecord(memoryC, {
    id: "access-c-1",
    accessibility: 0,
    recordedAtMinute: 100,
});
const futureA = revisePersonalMemoryAccessibilityRecord(memoryA, initialA, {
    id: "access-a-future",
    accessibilityChange: -70,
    recordedAtMinute: 300,
    changeReason: "forgetting",
});
const currentA = revisePersonalMemoryAccessibilityRecord(memoryA, initialA, {
    id: "access-a-current",
    accessibilityChange: -20,
    recordedAtMinute: 200,
    changeReason: "forgetting",
});

const result = findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 250,
    memories,
    associations: [associationA, associationB, associationC, associationOtherNpc],
    accessibilityRecords: [initialA, initialB, initialC, currentA, futureA],
});

assert(result.length === 2, "Отбираются только доступные воспоминания владельца: OK");
assert(result[0].memory.id === "memory-a", "Кандидаты ранжируются по силе связи с учётом доступности: OK");
assert(result[1].memory.id === "memory-b", "Второй кандидат занимает соответствующее место: OK");
assert(result[0].rankingScore === 54, "Относительный приоритет рассчитывается как сила × доступность / 100: OK");
assert(result[1].accessibilityRecord.id === "access-a-current", "Используется последняя запись доступности на текущее время: OK");
assert(!result.some((candidate) => candidate.memory.id === "memory-c"), "Нулевая доступность исключает кандидата: OK");
assert(!result.some((candidate) => candidate.memory.id === "memory-other"), "Чужие воспоминания исключаются: OK");

const duplicateAssociation = createPersonalMemoryAssociationRecord(memoryA, {
    id: "assoc-a-stronger",
    cueType: "location",
    cueId: "cafe",
    strength: 95,
    sourceType: "conversation",
    sourceId: "conversation-a",
    formedAtMinute: 150,
});
const deduplicated = findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 250,
    memories: [memoryA],
    associations: [associationA, duplicateAssociation],
    accessibilityRecords: [currentA],
});
assert(deduplicated.length === 1, "Несколько ассоциаций не дублируют одно воспоминание: OK");
assert(deduplicated[0].association.id === "assoc-a-stronger", "Выбирается наиболее сильная подходящая ассоциация: OK");

const wrongCue = findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "object", cueId: "cafe" },
    currentMinute: 250,
    memories: [memoryA],
    associations: [associationA],
    accessibilityRecords: [currentA],
});
assert(wrongCue.length === 0, "Тип стимула также должен совпадать: OK");

const noAccessibility = findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 250,
    memories: [memoryA],
    associations: [associationA],
    accessibilityRecords: [],
});
assert(noAccessibility.length === 0, "Отсутствующая доступность не считается полной: OK");

const beforeAssociation = findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 105,
    memories: [memoryA],
    associations: [associationA],
    accessibilityRecords: [initialA],
});
assert(beforeAssociation.length === 0, "Ассоциации из будущего не используются: OK");

expectError(() => findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: -1,
    memories: [memoryA],
    associations: [associationA],
    accessibilityRecords: [initialA],
}), "отрицательное текущее время");

expectError(() => findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 250,
    memories: [memoryA, memoryA],
    associations: [associationA],
    accessibilityRecords: [initialA],
}), "повторяющийся ID воспоминания");

expectError(() => findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 250,
    memories: [memoryA],
    associations: [associationA],
    accessibilityRecords: [initialA, createPersonalMemoryAccessibilityRecord(memoryA, {
        id: "access-same-time",
        accessibility: 70,
        recordedAtMinute: 100,
    })],
}), "неоднозначные записи доступности с одинаковым временем");

assert(memoryA.summary === "Воспоминание memory-a", "Исходное воспоминание не изменяется: OK");
assert(initialA.accessibility === 80, "Исходная доступность не изменяется: OK");
assert(associationA.strength === 90, "Исходная ассоциация не изменяется: OK");

console.log("Поиск по точному стимулу и владельцу: OK");
console.log("Ранжирование с учётом доступности: OK");
console.log("Исключение будущих, забытых и недоступных записей: OK");
console.log("Дедупликация воспоминаний и выбор сильной связи: OK");
console.log("Валидация входных данных и неоднозначной истории: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
