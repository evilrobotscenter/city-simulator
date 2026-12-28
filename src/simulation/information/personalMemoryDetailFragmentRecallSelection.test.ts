import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import { createPersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";
import { createPersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import { selectPersonalMemoryDetailFragmentRecall } from "./personalMemoryDetailFragmentRecallSelection";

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
    id: "memory-fragment-selection",
    characterId: "npc-fragment-selection",
    sourceType: "conversation",
    sourceId: "conversation-fragment-selection",
    occurredAtMinute: 0,
    formedAtMinute: 10,
    importance: 70,
    emotionalValence: 20,
    emotionalIntensity: 40,
    summary: "Друг предложил вместе поехать за город завтра.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-fragment-selection",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город завтра.",
    importance: 70,
    formedAtMinute: 10,
});
const fragments = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "fragment-subject", fragmentType: "subject", content: "друг", orderIndex: 0, importance: 80 },
    { id: "fragment-action", fragmentType: "action", content: "предложил поехать", orderIndex: 1, importance: 70 },
    { id: "fragment-location", fragmentType: "location", content: "за город", orderIndex: 2, importance: 40 },
]);
const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-fragment-selection",
    recalledAtMinute: 110,
    triggerType: "conversation",
});
const detailRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "detail-retention",
    retention: 90,
    recordedAtMinute: 10,
});
const detailRecall = createPersonalMemoryDetailRecallRecord(
    memory,
    detail,
    recall,
    detailRetention,
    {
        id: "detail-recall",
        outcome: "partially_recalled",
        recalledContent: "Друг что-то предлагал.",
        retentionAtRecall: 80,
        confidence: 60,
    },
);
const fragmentRetention = createPersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, fragments[0],
    { id: "fragment-retention", retention: 100, recordedAtMinute: 10 },
);
const forgettingSettings = {
    baseHalfLifeMinutes: 100,
    fragmentImportanceRetentionFactor: 0,
    memoryEmotionalIntensityRetentionFactor: 0,
    individualRetentionMultiplier: 1,
};
const selectionSettings = { maximumFragmentRecallChance: 80 };
const input = {
    memory, detail, fragment: fragments[0], recall, detailRecall,
    previousRetention: fragmentRetention, forgettingSettings,
    selectionSettings, recallRoll: 20,
};

const selected = selectPersonalMemoryDetailFragmentRecall(input);
assert(selected.fragmentId === fragments[0].id, "Результат ссылается на выбранный фрагмент: OK");
assert(selected.detailRecallRecordId === detailRecall.id, "Связь с частично воспроизведённой деталью: OK");
assert(selected.recallRecordId === recall.id, "Связь с конкретным извлечением: OK");
assert(selected.retentionRecordId === fragmentRetention.id, "Ссылка на последний снимок сохранности: OK");
assert(selected.retentionAtRecall < 100, "Расчёт актуальной сохранности на момент извлечения: OK");
assert(selected.recallChance > 0 && selected.recallChance < 80, "Вероятность зависит от актуальной сохранности: OK");
assert(selected.wasRecalled === true, "Внешний бросок ниже вероятности даёт успех: OK");

const failed = selectPersonalMemoryDetailFragmentRecall({
    ...input,
    recallRoll: 99.999,
});
assert(failed.wasRecalled === false, "Независимый бросок может дать неудачу: OK");

const certain = selectPersonalMemoryDetailFragmentRecall({
    ...input,
    selectionSettings: { maximumFragmentRecallChance: 100 },
    forgettingSettings: {
        ...forgettingSettings,
        baseHalfLifeMinutes: 1e20,
    },
    recallRoll: 0,
});
assert(certain.wasRecalled === true, "Максимальный шанс при практически полной сохранности: OK");

const notRecalledDetail = {
    ...detailRecall,
    outcome: "not_recalled" as const,
    recalledContent: undefined,
};
expectError(
    () => selectPersonalMemoryDetailFragmentRecall({ ...input, detailRecall: notRecalledDetail }),
    "родительская деталь не воспроизведена",
);
expectError(
    () => selectPersonalMemoryDetailFragmentRecall({ ...input, recallRoll: 100 }),
    "бросок вне диапазона",
);
expectError(
    () => selectPersonalMemoryDetailFragmentRecall({
        ...input,
        selectionSettings: { maximumFragmentRecallChance: 101 },
    }),
    "вероятность выше 100",
);
expectError(
    () => selectPersonalMemoryDetailFragmentRecall({
        ...input,
        fragment: fragments[1],
    }),
    "снимок принадлежит другому фрагменту",
);
expectError(
    () => selectPersonalMemoryDetailFragmentRecall({
        ...input,
        detailRecall: { ...detailRecall, recallRecordId: "other-recall" },
    }),
    "несовпадающая запись извлечения",
);
expectError(
    () => selectPersonalMemoryDetailFragmentRecall({
        ...input,
        previousRetention: { ...fragmentRetention, recordedAtMinute: 111 },
    }),
    "снимок из будущего",
);

const memorySnapshot = { ...memory };
const detailSnapshot = { ...detail };
const fragmentSnapshot = { ...fragments[0] };
const retentionSnapshot = { ...fragmentRetention };
selectPersonalMemoryDetailFragmentRecall(input);
assert(
    memory.id === memorySnapshot.id &&
    detail.content === detailSnapshot.content &&
    fragments[0].content === fragmentSnapshot.content &&
    fragmentRetention.retention === retentionSnapshot.retention,
    "Неизменность исходных записей: OK",
);

console.log("Извлечение фрагмента после полного/частичного воспроизведения детали: OK");
console.log("Актуальная сохранность и вероятность: OK");
console.log("Независимый внешний бросок: OK");
console.log("Блокировка при невоспроизведённой детали: OK");
console.log("Валидация связей, времени и настроек: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
