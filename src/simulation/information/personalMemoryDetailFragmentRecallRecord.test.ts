import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import { createPersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";
import { createPersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import { selectPersonalMemoryDetailFragmentRecall } from "./personalMemoryDetailFragmentRecallSelection";
import { createPersonalMemoryDetailFragmentRecallRecord } from "./personalMemoryDetailFragmentRecallRecord";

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
    id: "memory-fragment-result",
    characterId: "npc-fragment-result",
    sourceType: "conversation",
    sourceId: "conversation-fragment-result",
    occurredAtMinute: 0,
    formedAtMinute: 10,
    importance: 70,
    emotionalValence: 20,
    emotionalIntensity: 40,
    summary: "Друг предложил вместе поехать за город завтра.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-fragment-result",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город завтра.",
    importance: 70,
    formedAtMinute: 10,
});
const fragment = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "fragment-subject-result", fragmentType: "subject", content: "друг", orderIndex: 0, importance: 80 },
])[0];
const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-fragment-result",
    recalledAtMinute: 110,
    triggerType: "conversation",
});
const detailRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "detail-retention-result",
    retention: 90,
    recordedAtMinute: 10,
});
const detailRecall = createPersonalMemoryDetailRecallRecord(memory, detail, recall, detailRetention, {
    id: "detail-recall-result",
    outcome: "partially_recalled",
    recalledContent: "Друг что-то предлагал.",
    retentionAtRecall: 80,
    confidence: 60,
});
const fragmentRetention = createPersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, fragment,
    { id: "fragment-retention-result", retention: 100, recordedAtMinute: 10 },
);
const forgettingSettings = {
    baseHalfLifeMinutes: 100,
    fragmentImportanceRetentionFactor: 0,
    memoryEmotionalIntensityRetentionFactor: 0,
    individualRetentionMultiplier: 1,
};
const selectionSettings = { maximumFragmentRecallChance: 80 };
const selectionInput = {
    memory, detail, fragment, recall, detailRecall,
    previousRetention: fragmentRetention, forgettingSettings,
    selectionSettings, recallRoll: 20,
};
const successfulSelection = selectPersonalMemoryDetailFragmentRecall(selectionInput);
const successful = createPersonalMemoryDetailFragmentRecallRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRetention,
    successfulSelection, { id: "fragment-recall-success" },
);
assert(successful.outcome === "recalled", "Фиксация успешного извлечения: OK");
assert(successful.fragmentId === fragment.id, "Связь с исходным фрагментом: OK");
assert(successful.detailRecallRecordId === detailRecall.id, "Связь с результатом родительской детали: OK");
assert(successful.recallRecordId === recall.id, "Связь с конкретным извлечением воспоминания: OK");
assert(successful.retentionRecordId === fragmentRetention.id, "Ссылка на использованный снимок сохранности: OK");
assert(successful.retentionAtRecall === successfulSelection.retentionAtRecall, "Сохранение расчётной сохранности: OK");
assert(successful.recallChance === successfulSelection.recallChance, "Сохранение рассчитанной вероятности: OK");
assert(successful.recalledAtMinute === recall.recalledAtMinute, "Фиксация времени извлечения: OK");
assert(!("content" in successful) && !("recalledContent" in successful), "Результат не копирует исходный текст: OK");

const failedSelection = selectPersonalMemoryDetailFragmentRecall({
    ...selectionInput,
    recallRoll: 99.999,
});
const failed = createPersonalMemoryDetailFragmentRecallRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRetention,
    failedSelection, { id: "fragment-recall-failed" },
);
assert(failed.outcome === "not_recalled", "Фиксация неудачной попытки без выдуманного содержания: OK");

expectError(
    () => createPersonalMemoryDetailFragmentRecallRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRetention,
        { ...successfulSelection, fragmentId: "another-fragment" },
        { id: "bad-fragment-link" },
    ),
    "несовпадающий фрагмент в результате отбора",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecallRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRetention,
        { ...successfulSelection, recallChance: 101 },
        { id: "bad-chance" },
    ),
    "вероятность вне диапазона",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecallRecord(
        memory, detail, fragment, recall, detailRecall,
        { ...fragmentRetention, recordedAtMinute: 111 },
        successfulSelection,
        { id: "future-retention" },
    ),
    "снимок сохранности из будущего",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecallRecord(
        memory, detail, fragment, recall,
        { ...detailRecall, outcome: "not_recalled" as const },
        fragmentRetention, successfulSelection,
        { id: "unavailable-parent" },
    ),
    "невоспроизведённая родительская деталь",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecallRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRetention,
        successfulSelection, { id: " " },
    ),
    "пустой ID новой записи",
);

const snapshots = {
    memory: { ...memory },
    detail: { ...detail },
    fragment: { ...fragment },
    detailRecall: { ...detailRecall },
    fragmentRetention: { ...fragmentRetention },
};
createPersonalMemoryDetailFragmentRecallRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRetention,
    successfulSelection, { id: "fragment-recall-immutable" },
);
assert(
    memory.summary === snapshots.memory.summary &&
    detail.content === snapshots.detail.content &&
    fragment.content === snapshots.fragment.content &&
    detailRecall.recalledContent === snapshots.detailRecall.recalledContent &&
    fragmentRetention.retention === snapshots.fragmentRetention.retention,
    "Создание результата не изменяет исходные записи: OK",
);

console.log("Фиксация успешного извлечения фрагмента: OK");
console.log("Фиксация неудачной попытки: OK");
console.log("Связи с фрагментом, деталью и воспоминанием: OK");
console.log("Сохранение расчётной сохранности и вероятности: OK");
console.log("Отсутствие копии исходного содержания: OK");
console.log("Валидация связей, диапазонов и времени: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
