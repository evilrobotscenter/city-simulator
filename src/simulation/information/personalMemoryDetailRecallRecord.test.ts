import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import { createPersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";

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
    summary: "NPC встретился с другом.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-1",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город.",
    importance: 60,
    formedAtMinute: 120,
});
const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-1",
    recalledAtMinute: 200,
    triggerType: "conversation",
});
const retention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "retention-1",
    retention: 65,
    recordedAtMinute: 180,
});

const full = createPersonalMemoryDetailRecallRecord(
    memory, detail, recall, retention,
    {
        id: "detail-recall-1",
        outcome: "recalled",
        retentionAtRecall: 60,
        recalledContent: "Друг предложил поехать за город.",
        confidence: 85,
    },
);
assert(full.recallRecordId === recall.id, "Связь с конкретным извлечением: OK");
assert(full.detailId === detail.id, "Связь с исходной деталью: OK");
assert(full.retentionRecordId === retention.id, "Фиксация использованного снимка сохранности: OK");
assert(full.outcome === "recalled", "Полное воспроизведение: OK");
assert(full.retentionAtRecall === 60, "Сохраняется расчётная сохранность на момент извлечения: OK");

const partial = createPersonalMemoryDetailRecallRecord(
    memory, detail, recall, retention,
    {
        id: "detail-recall-2",
        outcome: "partially_recalled",
        retentionAtRecall: 60,
        recalledContent: "Кажется, он предлагал куда-то поехать вместе.",
        confidence: 45,
    },
);
assert(partial.outcome === "partially_recalled", "Частичное и неопределённое воспроизведение: OK");
assert(partial.recalledContent !== detail.content, "Воспроизведённое содержание может отличаться от исходной детали: OK");

const unavailable = createPersonalMemoryDetailRecallRecord(
    memory, detail, recall, retention,
    {
        id: "detail-recall-3",
        outcome: "not_recalled",
        retentionAtRecall: 60,
        confidence: 0,
    },
);
assert(unavailable.recalledContent === undefined, "Невспомненная деталь не содержит выдуманного текста: OK");

const trimmed = createPersonalMemoryDetailRecallRecord(
    memory, detail, recall, retention,
    {
        id: " detail-recall-trimmed ",
        outcome: "recalled",
        retentionAtRecall: 60,
        recalledContent: "  Он предложил поехать вместе.  ",
        confidence: 100,
    },
);
assert(trimmed.id === "detail-recall-trimmed", "Нормализация ID: OK");
assert(trimmed.recalledContent === "Он предложил поехать вместе.", "Нормализация воспроизведённого содержания: OK");
assert(trimmed.confidence === 100, "Допускается верхняя граница уверенности: OK");

expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: " ",
        outcome: "recalled",
        retentionAtRecall: 60,
        recalledContent: "Текст",
        confidence: 50,
    }),
    "пустой ID",
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: "bad-outcome",
        outcome: "distorted" as never,
        retentionAtRecall: 60,
        recalledContent: "Текст",
        confidence: 50,
    }),
    "неизвестный результат",
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: "bad-retention-at-recall",
        outcome: "recalled",
        retentionAtRecall: 101,
        recalledContent: "Текст",
        confidence: 50,
    }),
    "сохранность на момент извлечения вне диапазона",
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: "bad-confidence",
        outcome: "recalled",
        retentionAtRecall: 60,
        recalledContent: "Текст",
        confidence: 101,
    }),
    "уверенность выше диапазона",
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: "missing-content",
        outcome: "partially_recalled",
        retentionAtRecall: 60,
        confidence: 30,
    }),
    "отсутствующее содержание",
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: "empty-content",
        outcome: "recalled",
        retentionAtRecall: 60,
        recalledContent: " ",
        confidence: 80,
    }),
    "пустое содержание",
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
        id: "content-on-failure",
        outcome: "not_recalled",
        retentionAtRecall: 60,
        recalledContent: "Что-то смутно помню.",
        confidence: 10,
    }),
    "содержание у невспомненной детали",
);

const futureRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "retention-future",
    retention: 90,
    recordedAtMinute: 201,
});
expectError(
    () => createPersonalMemoryDetailRecallRecord(memory, detail, recall, futureRetention, {
        id: "future-snapshot",
        outcome: "recalled",
        retentionAtRecall: 60,
        recalledContent: "Текст",
        confidence: 80,
    }),
    "снимок сохранности из будущего",
);

const otherRecall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-other",
    recalledAtMinute: 200,
    triggerType: "person",
});
const otherCharacterMemory = createPersonalMemoryRecord({
    id: "memory-other",
    characterId: "npc-2",
    sourceType: "life_event",
    sourceId: "event-other",
    occurredAtMinute: 100,
    formedAtMinute: 120,
    importance: 30,
    emotionalValence: 0,
    emotionalIntensity: 10,
    summary: "Другое воспоминание.",
});
const otherCharacterDetail = createPersonalMemoryDetailRecord(otherCharacterMemory, {
    id: "detail-other",
    detailType: "location",
    content: "Парк.",
    importance: 30,
    formedAtMinute: 120,
});
const otherCharacterRetention = createPersonalMemoryDetailRetentionRecord(
    otherCharacterMemory, otherCharacterDetail,
    { id: "retention-other", retention: 50, recordedAtMinute: 180 },
);
expectError(
    () => createPersonalMemoryDetailRecallRecord(
        memory, otherCharacterDetail, otherRecall, otherCharacterRetention,
        {
            id: "wrong-owner",
            outcome: "recalled",
            retentionAtRecall: 60,
            recalledContent: "Парк.",
            confidence: 50,
        },
    ),
    "чужая деталь",
);

const snapshot = {
    memory: { ...memory },
    detail: { ...detail },
    recall: { ...recall },
    retention: { ...retention },
};
createPersonalMemoryDetailRecallRecord(memory, detail, recall, retention, {
    id: "detail-recall-immutable",
    outcome: "partially_recalled",
    retentionAtRecall: 60,
    recalledContent: "Он что-то предложил.",
    confidence: 35,
});
assert(
    memory.summary === snapshot.memory.summary &&
    detail.content === snapshot.detail.content &&
    recall.id === snapshot.recall.id &&
    retention.retention === snapshot.retention.retention,
    "Создание реконструкции не изменяет исходные записи: OK",
);

console.log("Связь с воспоминанием, деталью и конкретным извлечением: OK");
console.log("Полное, частичное и неудачное воспроизведение: OK");
console.log("Субъективное содержание и уверенность: OK");
console.log("Валидация снимка сохранности на момент извлечения: OK");
console.log("Валидация владельца, результата и обязательных полей: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
