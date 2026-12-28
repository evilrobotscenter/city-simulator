import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import { createPersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import { createPersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailFragmentRecallRecord } from "./personalMemoryDetailFragmentRecallRecord";
import type { PersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";
import { createPersonalMemoryDetailReconstructionRecord } from "./personalMemoryDetailReconstructionRecord";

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
    id: "memory-detail-assembly",
    characterId: "npc-detail-assembly",
    sourceType: "conversation",
    sourceId: "conversation-detail-assembly",
    occurredAtMinute: 0,
    formedAtMinute: 10,
    importance: 75,
    emotionalValence: 20,
    emotionalIntensity: 35,
    summary: "Друг предложил вместе поехать за город.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-detail-assembly",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город завтра утром.",
    importance: 75,
    formedAtMinute: 10,
});
const fragments = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "fragment-assembly-0", fragmentType: "subject", content: "ИСХОДНИК: друг", orderIndex: 0, importance: 80 },
    { id: "fragment-assembly-1", fragmentType: "action", content: "ИСХОДНИК: предложил поехать", orderIndex: 1, importance: 90 },
    { id: "fragment-assembly-2", fragmentType: "time", content: "ИСХОДНИК: завтра утром", orderIndex: 2, importance: 40 },
]);
const recall = createPersonalMemoryRecallRecord(memory, {
    id: "recall-detail-assembly",
    recalledAtMinute: 120,
    triggerType: "conversation",
});
const detailRetention = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "detail-retention-assembly",
    retention: 85,
    recordedAtMinute: 10,
});
const detailRecall = createPersonalMemoryDetailRecallRecord(
    memory, detail, recall, detailRetention,
    {
        id: "detail-recall-assembly",
        outcome: "partially_recalled",
        recalledContent: "Друг что-то предложил.",
        retentionAtRecall: 70,
        confidence: 55,
    },
);

const fragmentRecalls: PersonalMemoryDetailFragmentRecallRecord[] = [
    {
        id: "fragment-recall-assembly-0",
        fragmentId: fragments[0].id,
        detailId: detail.id,
        memoryId: memory.id,
        characterId: memory.characterId,
        detailRecallRecordId: detailRecall.id,
        recallRecordId: recall.id,
        retentionRecordId: "retention-0",
        retentionAtRecall: 90,
        recallChance: 95,
        recalledAtMinute: recall.recalledAtMinute,
        outcome: "recalled",
    },
    {
        id: "fragment-recall-assembly-1",
        fragmentId: fragments[1].id,
        detailId: detail.id,
        memoryId: memory.id,
        characterId: memory.characterId,
        detailRecallRecordId: detailRecall.id,
        recallRecordId: recall.id,
        retentionRecordId: "retention-1",
        retentionAtRecall: 20,
        recallChance: 30,
        recalledAtMinute: recall.recalledAtMinute,
        outcome: "not_recalled",
    },
    {
        id: "fragment-recall-assembly-2",
        fragmentId: fragments[2].id,
        detailId: detail.id,
        memoryId: memory.id,
        characterId: memory.characterId,
        detailRecallRecordId: detailRecall.id,
        recallRecordId: recall.id,
        retentionRecordId: "retention-2",
        retentionAtRecall: 65,
        recallChance: 70,
        recalledAtMinute: recall.recalledAtMinute,
        outcome: "recalled",
    },
];

const reconstructions: PersonalMemoryDetailFragmentReconstructionRecord[] = [
    {
        id: "fragment-reconstruction-assembly-0",
        fragmentRecallRecordId: fragmentRecalls[0].id,
        fragmentId: fragments[0].id,
        detailId: detail.id,
        memoryId: memory.id,
        characterId: memory.characterId,
        detailRecallRecordId: detailRecall.id,
        recallRecordId: recall.id,
        reconstructedContent: "Мой друг.",
        reconstructionCompleteness: 90,
        confidence: 95,
        reconstructedAtMinute: recall.recalledAtMinute,
    },
    {
        id: "fragment-reconstruction-assembly-2",
        fragmentRecallRecordId: fragmentRecalls[2].id,
        fragmentId: fragments[2].id,
        detailId: detail.id,
        memoryId: memory.id,
        characterId: memory.characterId,
        detailRecallRecordId: detailRecall.id,
        recallRecordId: recall.id,
        reconstructedContent: "Кажется, на следующий день.",
        reconstructionCompleteness: 45,
        confidence: 35,
        reconstructedAtMinute: recall.recalledAtMinute,
    },
];

const assembled = createPersonalMemoryDetailReconstructionRecord(
    memory, detail, recall, detailRecall, fragments, fragmentRecalls, reconstructions,
    { id: "assembled-detail-1" },
);
assert(assembled.segments.length === 3, "Сохранение всех позиций исходной детали: OK");
assert(
    assembled.segments[0].status === "reconstructed" &&
    assembled.segments[0].content === "Мой друг." &&
    assembled.segments[0].orderIndex === 0,
    "Первый фрагмент собран на своём месте: OK",
);
assert(
    assembled.segments[1].status === "missing" &&
    assembled.segments[1].fragmentId === fragments[1].id &&
    !("content" in assembled.segments[1]),
    "Невспомненный фрагмент остаётся явным пропуском без текста: OK",
);
assert(
    assembled.segments[2].status === "reconstructed" &&
    assembled.segments[2].content === "Кажется, на следующий день.",
    "Последующий фрагмент не сдвигается из-за пропуска: OK",
);
assert(
    assembled.totalFragmentCount === 3 &&
    assembled.reconstructedFragmentCount === 2 &&
    assembled.missingFragmentCount === 1,
    "Подсчёт восстановленных и пропущенных фрагментов: OK",
);
assert(
    assembled.fragmentCoveragePercent === (2 / 3) * 100,
    "Покрытие рассчитывается по количеству фрагментов, не как смысловая полнота: OK",
);
assert(
    assembled.segments.every((segment) => segment.status !== "reconstructed" || !segment.content.startsWith("ИСХОДНИК:")),
    "Сборка использует реконструкции, а не исходный текст фрагментов: OK",
);

expectError(
    () => createPersonalMemoryDetailReconstructionRecord(
        memory, detail, recall, detailRecall, fragments, fragmentRecalls.slice(0, 2), reconstructions,
        { id: "missing-recall-record" },
    ),
    "отсутствующий результат извлечения",
);
expectError(
    () => createPersonalMemoryDetailReconstructionRecord(
        memory, detail, recall, detailRecall, fragments, fragmentRecalls,
        reconstructions.filter((item) => item.fragmentId !== fragments[0].id),
        { id: "missing-reconstruction" },
    ),
    "успешное извлечение без реконструкции",
);
expectError(
    () => createPersonalMemoryDetailReconstructionRecord(
        memory, detail, recall, detailRecall, fragments, fragmentRecalls,
        [...reconstructions, {
            ...reconstructions[1],
            id: "invalid-reconstruction-for-missing",
            fragmentRecallRecordId: fragmentRecalls[1].id,
            fragmentId: fragments[1].id,
        }],
        { id: "reconstruction-after-failure" },
    ),
    "реконструкция невспомненного фрагмента",
);
expectError(
    () => createPersonalMemoryDetailReconstructionRecord(
        memory, detail, recall, detailRecall,
        [...fragments, { ...fragments[0] }],
        [...fragmentRecalls, { ...fragmentRecalls[0], id: "duplicate-fragment-recall" }],
        reconstructions,
        { id: "duplicate-fragment" },
    ),
    "повторяющийся фрагмент",
);
expectError(
    () => createPersonalMemoryDetailReconstructionRecord(
        memory, detail, recall, detailRecall, fragments,
        fragmentRecalls.map((item, index) => index === 2 ? { ...item, recallRecordId: "another-recall" } : item),
        reconstructions,
        { id: "mixed-recall-attempts" },
    ),
    "смешение разных попыток извлечения",
);
expectError(
    () => createPersonalMemoryDetailReconstructionRecord(
        memory, detail, recall, detailRecall, fragments, fragmentRecalls,
        reconstructions.map((item, index) => index === 0 ? { ...item, detailId: "another-detail" } : item),
        { id: "wrong-reconstruction-detail" },
    ),
    "реконструкция другой детали",
);

const originalFragmentContents = fragments.map((fragment) => fragment.content);
const originalReconstructionContents = reconstructions.map((item) => item.reconstructedContent);
createPersonalMemoryDetailReconstructionRecord(
    memory, detail, recall, detailRecall, fragments, fragmentRecalls, reconstructions,
    { id: "assembled-detail-immutable" },
);
assert(
    fragments.every((fragment, index) => fragment.content === originalFragmentContents[index]) &&
    reconstructions.every((item, index) => item.reconstructedContent === originalReconstructionContents[index]),
    "Сборка не изменяет исходные фрагменты и реконструкции: OK",
);

console.log("Упорядоченная сборка реконструкций: OK");
console.log("Явные пропуски без выдуманного содержания: OK");
console.log("Разделение покрытия фрагментов и смысловой полноты: OK");
console.log("Проверка полноты набора результатов и реконструкций: OK");
console.log("Запрет реконструкции невспомненного фрагмента: OK");
console.log("Проверка принадлежности и единства попытки извлечения: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
