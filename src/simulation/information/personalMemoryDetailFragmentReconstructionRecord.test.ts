import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import { createPersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";
import { createPersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import { selectPersonalMemoryDetailFragmentRecall } from "./personalMemoryDetailFragmentRecallSelection";
import { createPersonalMemoryDetailFragmentRecallRecord } from "./personalMemoryDetailFragmentRecallRecord";
import { createPersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";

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
    id: "memory-fragment-reconstruction",
    characterId: "npc-fragment-reconstruction",
    sourceType: "conversation",
    sourceId: "conversation-fragment-reconstruction",
    occurredAtMinute: 0,
    formedAtMinute: 10,
    importance: 70,
    emotionalValence: 20,
    emotionalIntensity: 40,
    summary: "Друг предложил вместе поехать за город завтра.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-fragment-reconstruction",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город завтра.",
    importance: 70,
    formedAtMinute: 10,
});
const fragment = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "fragment-action-reconstruction", fragmentType: "action", content: "предложил поехать", orderIndex: 0, importance: 70 },
])[0];
const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-fragment-reconstruction",
    recalledAtMinute: 110,
    triggerType: "conversation",
});
const detailRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "detail-retention-reconstruction",
    retention: 90,
    recordedAtMinute: 10,
});
const detailRecall = createPersonalMemoryDetailRecallRecord(
    memory, detail, recall, detailRetention,
    {
        id: "detail-recall-reconstruction",
        outcome: "partially_recalled",
        recalledContent: "Друг что-то предлагал.",
        retentionAtRecall: 80,
        confidence: 60,
    },
);
const fragmentRetention = createPersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, fragment,
    { id: "fragment-retention-reconstruction", retention: 100, recordedAtMinute: 10 },
);
const selection = selectPersonalMemoryDetailFragmentRecall({
    memory, detail, fragment, recall, detailRecall,
    previousRetention: fragmentRetention,
    forgettingSettings: {
        baseHalfLifeMinutes: 1e20,
        fragmentImportanceRetentionFactor: 0,
        memoryEmotionalIntensityRetentionFactor: 0,
        individualRetentionMultiplier: 1,
    },
    selectionSettings: { maximumFragmentRecallChance: 100 },
    recallRoll: 0,
});
const fragmentRecall = createPersonalMemoryDetailFragmentRecallRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRetention,
    selection, { id: "fragment-recall-reconstruction" },
);

const vague = createPersonalMemoryDetailFragmentReconstructionRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRecall,
    {
        id: "reconstruction-vague",
        reconstructedContent: "Кажется, он предлагал что-то сделать вместе.",
        reconstructionCompleteness: 35,
        confidence: 30,
    },
);
assert(vague.reconstructionCompleteness === 35, "Фиксация неполной реконструкции: OK");
assert(vague.confidence === 30, "Независимая субъективная уверенность: OK");
assert(vague.reconstructedContent !== fragment.content, "Реконструкция не обязана совпадать с исходным содержанием: OK");
assert(vague.fragmentRecallRecordId === fragmentRecall.id, "Связь с успешным извлечением: OK");
assert(vague.detailRecallRecordId === detailRecall.id, "Связь с родительской деталью: OK");
assert(vague.reconstructedAtMinute === recall.recalledAtMinute, "Фиксация времени реконструкции: OK");

const confidentButIncomplete = createPersonalMemoryDetailFragmentReconstructionRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRecall,
    {
        id: "reconstruction-confident",
        reconstructedContent: "Он предложил поехать.",
        reconstructionCompleteness: 45,
        confidence: 95,
    },
);
assert(
    confidentButIncomplete.reconstructionCompleteness < confidentButIncomplete.confidence,
    "Полнота не подменяет уверенность: OK",
);

expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall, detailRecall,
        { ...fragmentRecall, outcome: "not_recalled" },
        { id: "failed-reconstruction", reconstructedContent: "Что-то", reconstructionCompleteness: 20, confidence: 20 },
    ),
    "реконструкция после неудачного извлечения",
);
expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRecall,
        { id: "empty-content", reconstructedContent: " ", reconstructionCompleteness: 20, confidence: 20 },
    ),
    "пустое содержание",
);
expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRecall,
        { id: "zero-completeness", reconstructedContent: "Смысл", reconstructionCompleteness: 0, confidence: 20 },
    ),
    "нулевая полнота",
);
expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRecall,
        { id: "over-completeness", reconstructedContent: "Смысл", reconstructionCompleteness: 101, confidence: 20 },
    ),
    "полнота выше 100",
);
expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall, detailRecall, fragmentRecall,
        { id: "over-confidence", reconstructedContent: "Смысл", reconstructionCompleteness: 50, confidence: 101 },
    ),
    "уверенность выше 100",
);
expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall,
        { ...detailRecall, outcome: "not_recalled" },
        fragmentRecall,
        { id: "unavailable-detail", reconstructedContent: "Смысл", reconstructionCompleteness: 50, confidence: 50 },
    ),
    "невоспроизведённая родительская деталь",
);
expectError(
    () => createPersonalMemoryDetailFragmentReconstructionRecord(
        memory, detail, fragment, recall, detailRecall,
        { ...fragmentRecall, fragmentId: "other-fragment" },
        { id: "wrong-fragment", reconstructedContent: "Смысл", reconstructionCompleteness: 50, confidence: 50 },
    ),
    "несовпадающий фрагмент",
);

const original = {
    memory: { ...memory },
    detail: { ...detail },
    fragment: { ...fragment },
    detailRecall: { ...detailRecall },
    fragmentRecall: { ...fragmentRecall },
};
createPersonalMemoryDetailFragmentReconstructionRecord(
    memory, detail, fragment, recall, detailRecall, fragmentRecall,
    {
        id: "reconstruction-immutable",
        reconstructedContent: "Он вроде предложил куда-то съездить.",
        reconstructionCompleteness: 25,
        confidence: 40,
    },
);
assert(
    memory.summary === original.memory.summary &&
    detail.content === original.detail.content &&
    fragment.content === original.fragment.content &&
    detailRecall.recalledContent === original.detailRecall.recalledContent &&
    fragmentRecall.outcome === original.fragmentRecall.outcome,
    "Создание реконструкции не изменяет исходные записи: OK",
);

console.log("Субъективная неполная реконструкция: OK");
console.log("Независимость полноты и уверенности: OK");
console.log("Связь с успешным извлечением и родительской деталью: OK");
console.log("Блокировка реконструкции после неудачного извлечения: OK");
console.log("Валидация содержания и диапазонов: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
