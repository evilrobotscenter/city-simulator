import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryAssociationRecord } from "./personalMemoryAssociation";
import { createPersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";
import { findPersonalMemoryRecallCandidates } from "./personalMemoryRecallCandidates";
import { selectPersonalMemoryRecallCandidate } from "./personalMemoryRecallSelection";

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

function makeCandidate(id: string, strength: number, accessibility: number) {
    const memory = createPersonalMemoryRecord({
        id,
        characterId: "npc-1",
        sourceType: "life_event",
        sourceId: "event-" + id,
        occurredAtMinute: 90,
        formedAtMinute: 100,
        importance: 60,
        emotionalValence: 40,
        emotionalIntensity: 70,
        summary: "Воспоминание " + id,
    });
    const association = createPersonalMemoryAssociationRecord(memory, {
        id: "assoc-" + id,
        cueType: "location",
        cueId: "cafe",
        strength,
        sourceType: "life_event",
        sourceId: "event-" + id,
        formedAtMinute: 110,
    });
    const accessibilityRecord = createPersonalMemoryAccessibilityRecord(memory, {
        id: "access-" + id,
        accessibility,
        recordedAtMinute: 100,
    });
    return {
        memory,
        association,
        accessibilityRecord,
        rankingScore: (strength * accessibility) / 100,
    };
}

const candidateA = makeCandidate("memory-a", 90, 60); // score 54
const candidateB = makeCandidate("memory-b", 70, 50); // score 35
const candidates = [candidateA, candidateB];

const missed = selectPersonalMemoryRecallCandidate({
    candidates,
    settings: { maximumRecallChance: 80 },
    recallRoll: 50,
    selectionRoll: 0,
});
assert(missed === null, "Неудачный бросок не вызывает воспоминание: OK");

const recalled = selectPersonalMemoryRecallCandidate({
    candidates,
    settings: { maximumRecallChance: 80 },
    recallRoll: 20,
    selectionRoll: 0,
});
assert(recalled?.candidate.memory.id === "memory-a", "Успешное извлечение выбирает кандидата по весу: OK");
assert(recalled?.recallChance === 43.2, "Шанс зависит от лучшего приоритета и настройки максимума: OK");

const lowerWeightedCandidate = selectPersonalMemoryRecallCandidate({
    candidates,
    settings: { maximumRecallChance: 100 },
    recallRoll: 0,
    selectionRoll: 99,
});
assert(lowerWeightedCandidate?.candidate.memory.id === "memory-b", "Более слабый кандидат тоже может быть выбран: OK");

const noCandidates = selectPersonalMemoryRecallCandidate({
    candidates: [],
    settings: { maximumRecallChance: 100 },
    recallRoll: 0,
    selectionRoll: 0,
});
assert(noCandidates === null, "Пустой список не создаёт извлечение: OK");

const disabled = selectPersonalMemoryRecallCandidate({
    candidates,
    settings: { maximumRecallChance: 0 },
    recallRoll: 0,
    selectionRoll: 0,
});
assert(disabled === null, "Нулевой максимальный шанс отключает извлечение: OK");

expectError(() => selectPersonalMemoryRecallCandidate({
    candidates,
    settings: { maximumRecallChance: 101 },
    recallRoll: 0,
    selectionRoll: 0,
}), "максимальный шанс вне диапазона");
expectError(() => selectPersonalMemoryRecallCandidate({
    candidates,
    settings: { maximumRecallChance: 80 },
    recallRoll: 100,
    selectionRoll: 0,
}), "бросок равен верхней границе");
expectError(() => selectPersonalMemoryRecallCandidate({
    candidates: [candidateA, candidateA],
    settings: { maximumRecallChance: 80 },
    recallRoll: 0,
    selectionRoll: 0,
}), "повторяющиеся кандидаты");

const found = findPersonalMemoryRecallCandidates({
    characterId: "npc-1",
    cue: { cueType: "location", cueId: "cafe" },
    currentMinute: 200,
    memories: [candidateA.memory, candidateB.memory],
    associations: [candidateA.association, candidateB.association],
    accessibilityRecords: [candidateA.accessibilityRecord, candidateB.accessibilityRecord],
});
assert(found.length === 2, "Кандидаты совместимы с предыдущим поисковым модулем: OK");

assert(candidateA.memory.summary === "Воспоминание memory-a", "Исходное воспоминание не изменяется: OK");
assert(candidateA.accessibilityRecord.accessibility === 60, "Доступность не меняется при выборе: OK");
assert(candidateA.association.strength === 90, "Сила ассоциации не изменяется: OK");

console.log("Вероятностный отказ от извлечения: OK");
console.log("Настраиваемый шанс на основе лучшего кандидата: OK");
console.log("Взвешенный выбор между кандидатами: OK");
console.log("Пустой список и отключённое извлечение: OK");
console.log("Валидация настроек, бросков и уникальности: OK");
console.log("Совместимость с поиском кандидатов и неизменность данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
