import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";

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
    sourceType: "conversation",
    sourceId: "conversation-1",
    occurredAtMinute: 100,
    formedAtMinute: 110,
    importance: 60,
    emotionalValence: 20,
    emotionalIntensity: 45,
    summary: "Друг предложил вместе поехать за город.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-1",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город завтра.",
    importance: 70,
    formedAtMinute: 110,
});

const fragments = createPersonalMemoryDetailFragmentRecords(detail, [
    {
        id: "fragment-time",
        fragmentType: "time",
        content: "завтра",
        orderIndex: 3,
        importance: 25,
    },
    {
        id: "fragment-action",
        fragmentType: "action",
        content: "предложил поехать",
        orderIndex: 1,
        importance: 85,
    },
    {
        id: "fragment-subject",
        fragmentType: "subject",
        content: "друг",
        orderIndex: 0,
        importance: 90,
    },
    {
        id: "fragment-destination",
        fragmentType: "location",
        content: "за город",
        orderIndex: 2,
        importance: 65,
    },
]);

assert(fragments.length === 4, "Создание всех смысловых фрагментов: OK");
assert(
    fragments.map((item) => item.orderIndex).join(",") === "0,1,2,3",
    "Фрагменты возвращаются в исходном порядке: OK",
);
assert(fragments[0].detailId === detail.id, "Связь с исходной деталью: OK");
assert(fragments.every((item) => item.memoryId === memory.id), "Связь с исходным воспоминанием: OK");
assert(fragments.every((item) => item.characterId === memory.characterId), "Владение NPC: OK");
assert(fragments.every((item) => item.formedAtMinute === detail.formedAtMinute), "Время формирования наследуется от детали: OK");
assert(fragments[1].content === "предложил поехать", "Фрагмент может быть смысловой частью, а не механической подстрокой: OK");

const sparsePositions = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "sparse-1", fragmentType: "subject", content: "друг", orderIndex: 2, importance: 50 },
    { id: "sparse-2", fragmentType: "action", content: "предложил", orderIndex: 8, importance: 50 },
]);
assert(
    sparsePositions.map((item) => item.orderIndex).join(",") === "2,8",
    "Допускаются пропуски в исходных позициях: OK",
);

expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, []),
    "пустой набор",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, [
        { id: "duplicate", fragmentType: "subject", content: "друг", orderIndex: 0, importance: 50 },
        { id: "duplicate", fragmentType: "action", content: "предложил", orderIndex: 1, importance: 50 },
    ]),
    "повторяющийся ID",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, [
        { id: "position-1", fragmentType: "subject", content: "друг", orderIndex: 0, importance: 50 },
        { id: "position-2", fragmentType: "action", content: "предложил", orderIndex: 0, importance: 50 },
    ]),
    "повторяющаяся позиция",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, [
        { id: "bad-type", fragmentType: "unknown" as never, content: "друг", orderIndex: 0, importance: 50 },
    ]),
    "неизвестный тип",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, [
        { id: "empty-content", fragmentType: "subject", content: " ", orderIndex: 0, importance: 50 },
    ]),
    "пустое содержание",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, [
        { id: "bad-order", fragmentType: "subject", content: "друг", orderIndex: -1, importance: 50 },
    ]),
    "отрицательная позиция",
);
expectError(
    () => createPersonalMemoryDetailFragmentRecords(detail, [
        { id: "bad-importance", fragmentType: "subject", content: "друг", orderIndex: 0, importance: 101 },
    ]),
    "важность вне диапазона",
);

const originalDetailContent = detail.content;
const originalFragmentInput = {
    id: "immutable",
    fragmentType: "exact_wording" as const,
    content: "Предложил поехать.",
    orderIndex: 0,
    importance: 50,
};
createPersonalMemoryDetailFragmentRecords(detail, [originalFragmentInput]);
assert(detail.content === originalDetailContent, "Разбиение не меняет исходную деталь: OK");
assert(originalFragmentInput.content === "Предложил поехать.", "Фабрика не меняет входные данные: OK");

console.log("Создание и упорядочивание смысловых фрагментов: OK");
console.log("Связи с деталью, воспоминанием и владельцем: OK");
console.log("Разреженные позиции и семантическое содержание: OK");
console.log("Валидация ID, типа, текста, порядка и важности: OK");
console.log("Неизменность исходной детали и входных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
