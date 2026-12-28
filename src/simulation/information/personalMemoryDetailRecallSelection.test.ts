import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import { selectPersonalMemoryDetailRecall } from "./personalMemoryDetailRecallSelection";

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
const forgettingSettings = {
    baseHalfLifeMinutes: 100,
    detailImportanceRetentionFactor: 1,
    memoryEmotionalIntensityRetentionFactor: 0.5,
    individualRetentionMultiplier: 1,
};
const selectionSettings = { maximumDetailRecallChance: 80 };

const failed = selectPersonalMemoryDetailRecall({
    memory, detail, recall, previousRetention: retention,
    forgettingSettings, selectionSettings, recallRoll: 99,
});
assert(failed.detailId === detail.id, "Результат связан с конкретной деталью: OK");
assert(failed.recallRecordId === recall.id, "Результат связан с извлечением воспоминания: OK");
assert(failed.retentionRecordId === retention.id, "Сохраняется исходный снимок сохранности: OK");
assert(failed.retentionAtRecall < retention.retention, "Используется расчётная сохранность на момент извлечения, а не устаревший снимок: OK");
assert(failed.recallChance > 0 && failed.recallChance < 80, "Вероятность учитывает актуальную сохранность: OK");
assert(!failed.wasRecalled, "Бросок выше вероятности означает неудачу: OK");

const succeeded = selectPersonalMemoryDetailRecall({
    memory, detail, recall, previousRetention: retention,
    forgettingSettings, selectionSettings, recallRoll: 0,
});
assert(succeeded.wasRecalled, "Бросок ниже вероятности означает успех: OK");
assert(
    Math.abs(succeeded.retentionAtRecall - failed.retentionAtRecall) < 1e-12 &&
    Math.abs(succeeded.recallChance - failed.recallChance) < 1e-12,
    "Одинаковые входные данные дают воспроизводимый расчёт: OK",
);

const noChance = selectPersonalMemoryDetailRecall({
    memory, detail, recall, previousRetention: retention,
    forgettingSettings,
    selectionSettings: { maximumDetailRecallChance: 0 },
    recallRoll: 0,
});
assert(noChance.recallChance === 0 && !noChance.wasRecalled, "Нулевой максимум исключает успешное воспроизведение: OK");

const certainAtFullRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "retention-full",
    retention: 100,
    recordedAtMinute: 200,
});
const fullChance = selectPersonalMemoryDetailRecall({
    memory, detail, recall, previousRetention: certainAtFullRetention,
    forgettingSettings,
    selectionSettings: { maximumDetailRecallChance: 100 },
    recallRoll: 99.999,
});
assert(fullChance.retentionAtRecall === 100, "Сохранность 100 без прошедшего времени остаётся полной: OK");
assert(fullChance.recallChance === 100 && fullChance.wasRecalled, "При максимальном шансе любой допустимый бросок успешен: OK");

const zeroRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "retention-zero",
    retention: 0,
    recordedAtMinute: 200,
});
const zeroResult = selectPersonalMemoryDetailRecall({
    memory, detail, recall, previousRetention: zeroRetention,
    forgettingSettings, selectionSettings, recallRoll: 0,
});
assert(zeroResult.recallChance === 0 && !zeroResult.wasRecalled, "Нулевая сохранность исключает воспроизведение: OK");

expectError(
    () => selectPersonalMemoryDetailRecall({
        memory, detail, recall, previousRetention: retention,
        forgettingSettings, selectionSettings, recallRoll: 100,
    }),
    "бросок равен 100",
);
expectError(
    () => selectPersonalMemoryDetailRecall({
        memory, detail, recall, previousRetention: retention,
        forgettingSettings,
        selectionSettings: { maximumDetailRecallChance: 101 },
        recallRoll: 0,
    }),
    "максимальный шанс вне диапазона",
);
expectError(
    () => selectPersonalMemoryDetailRecall({
        memory, detail, recall, previousRetention: retention,
        forgettingSettings: { ...forgettingSettings, baseHalfLifeMinutes: 0 },
        selectionSettings, recallRoll: 0,
    }),
    "некорректные настройки забывания",
);
const otherRecall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-other",
    recalledAtMinute: 200,
    triggerType: "person",
});
expectError(
    () => selectPersonalMemoryDetailRecall({
        memory, detail,
        recall: { ...otherRecall, memoryId: "other-memory" },
        previousRetention: retention,
        forgettingSettings, selectionSettings, recallRoll: 0,
    }),
    "извлечение другого воспоминания",
);

const snapshot = {
    memory: { ...memory },
    detail: { ...detail },
    recall: { ...recall },
    retention: { ...retention },
};
selectPersonalMemoryDetailRecall({
    memory, detail, recall, previousRetention: retention,
    forgettingSettings, selectionSettings, recallRoll: 0,
});
assert(
    memory.summary === snapshot.memory.summary &&
    detail.content === snapshot.detail.content &&
    recall.id === snapshot.recall.id &&
    retention.retention === snapshot.retention.retention,
    "Попытка воспроизведения не меняет исходные записи: OK",
);

console.log("Расчёт актуальной сохранности на момент извлечения: OK");
console.log("Вероятность зависит от сохранности детали: OK");
console.log("Независимый внешний бросок и воспроизводимость: OK");
console.log("Нулевые и максимальные вероятности: OK");
console.log("Валидация времени, связей и настроек: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
