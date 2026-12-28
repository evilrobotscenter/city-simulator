import {
    createPersonalBiographicalArchiveRecord,
    type CreatePersonalBiographicalArchiveRecordInput,
} from "./personalBiographicalArchiveRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const input: CreatePersonalBiographicalArchiveRecordInput = {
    id: "bio-entry-1",
    characterId: "npc-1",
    sourceEventId: "life-event-1",
    eventType: "child_birth",
    occurredAtMinute: 120,
    recordedAtMinute: 180,
    summary: "У персонажа родился ребёнок.",
};

const record = createPersonalBiographicalArchiveRecord(input);
assert(record.id === input.id, "Сохранение ID архивной записи: OK");
assert(record.characterId === input.characterId, "Привязка к конкретному NPC: OK");
assert(record.sourceEventId === input.sourceEventId, "Ссылка на исходное событие: OK");
assert(record.eventType === "child_birth", "Сохранение типа биографического события: OK");
assert(record.occurredAtMinute === 120 && record.recordedAtMinute === 180, "Разделение времени события и архивирования: OK");

const delayedRecord = createPersonalBiographicalArchiveRecord({
    ...input,
    id: "bio-entry-delayed",
    eventType: "death_of_close_person",
    occurredAtMinute: 50,
    recordedAtMinute: 500,
});
assert(delayedRecord.recordedAtMinute > delayedRecord.occurredAtMinute, "Допускается позднее внесение события в архив: OK");

const unchangedInput = { ...input };
createPersonalBiographicalArchiveRecord(input);
assert(
    input.id === unchangedInput.id &&
    input.characterId === unchangedInput.characterId &&
    input.sourceEventId === unchangedInput.sourceEventId &&
    input.summary === unchangedInput.summary,
    "Исходные данные не изменяются: OK",
);

expectError(
    () => createPersonalBiographicalArchiveRecord({ ...input, id: " " }),
    "пустой ID записи",
);
expectError(
    () => createPersonalBiographicalArchiveRecord({ ...input, characterId: "" }),
    "пустой ID персонажа",
);
expectError(
    () => createPersonalBiographicalArchiveRecord({ ...input, sourceEventId: " " }),
    "пустой ID исходного события",
);
expectError(
    () => createPersonalBiographicalArchiveRecord({ ...input, occurredAtMinute: -1 }),
    "отрицательное время события",
);
expectError(
    () => createPersonalBiographicalArchiveRecord({ ...input, recordedAtMinute: 119 }),
    "архивирование раньше события",
);
expectError(
    () => createPersonalBiographicalArchiveRecord({ ...input, summary: "  " }),
    "пустое содержание",
);
expectError(
    () => createPersonalBiographicalArchiveRecord({
        ...input,
        eventType: "unknown_type" as CreatePersonalBiographicalArchiveRecordInput["eventType"],
    }),
    "неизвестный тип события",
);

console.log("Создание биографической записи: OK");
console.log("Привязка записи к NPC и исходному событию: OK");
console.log("Разделение времени события и архивирования: OK");
console.log("Допускается позднее внесение события: OK");
console.log("Проверка обязательных полей и диапазонов: OK");
console.log("Неизменность исходных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
