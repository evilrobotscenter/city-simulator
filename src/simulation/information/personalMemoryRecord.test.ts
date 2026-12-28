import {
    createPersonalMemoryRecord,
    CreatePersonalMemoryRecordInput,
} from "./personalMemoryRecord";

const baseInput: CreatePersonalMemoryRecordInput = {
    id: "memory-1",
    characterId: "character-1",
    sourceType: "life_event",
    sourceId: "event-1",
    occurredAtMinute: 100,
    formedAtMinute: 100,
    importance: 75,
    emotionalValence: 60,
    emotionalIntensity: 65,
    summary: "Персонаж провёл приятный вечер с другом.",
};

function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try {
        action();
    } catch {
        thrown = true;
    }
    if (!thrown) {
        throw new Error(`Ожидалась ошибка: ${label}`);
    }
}

const memory = createPersonalMemoryRecord(baseInput);
if (
    memory.id !== "memory-1" ||
    memory.characterId !== "character-1" ||
    memory.sourceId !== "event-1"
) {
    throw new Error("Не сохранены идентификаторы воспоминания.");
}
console.log("Создание личного воспоминания: OK");

const delayedMemory = createPersonalMemoryRecord({
    ...baseInput,
    id: "memory-2",
    occurredAtMinute: 100,
    formedAtMinute: 125,
});
if (delayedMemory.formedAtMinute !== 125) {
    throw new Error("Не поддерживается отложенное формирование воспоминания.");
}
console.log("Разделение времени события и формирования воспоминания: OK");

const negativeMemory = createPersonalMemoryRecord({
    ...baseInput,
    id: "memory-3",
    emotionalValence: -85,
    importance: 100,
});
if (negativeMemory.emotionalValence !== -85 || negativeMemory.emotionalIntensity !== 65 || negativeMemory.importance !== 100) {
    throw new Error("Некорректно сохранены субъективные оценки.");
}
const intenseMemory = createPersonalMemoryRecord({ ...baseInput, id: "memory-intense", emotionalIntensity: 100 });
if (intenseMemory.emotionalIntensity !== 100) {
    throw new Error("Не сохранена эмоциональная интенсивность.");
}
console.log("Субъективная важность, эмоциональная окраска и интенсивность: OK");

const trimmed = createPersonalMemoryRecord({
    ...baseInput,
    id: " memory-4 ",
    characterId: " character-1 ",
    sourceId: " event-1 ",
    summary: "  Воспоминание  ",
});
if (trimmed.id !== "memory-4" || trimmed.summary !== "Воспоминание") {
    throw new Error("Строковые значения не нормализованы.");
}
console.log("Нормализация строковых полей: OK");

expectError(() => createPersonalMemoryRecord({ ...baseInput, id: " " }), "пустой ID");
expectError(() => createPersonalMemoryRecord({ ...baseInput, sourceType: "invalid" as never }), "неизвестный источник");
expectError(() => createPersonalMemoryRecord({ ...baseInput, occurredAtMinute: -1 }), "отрицательное время события");
expectError(() => createPersonalMemoryRecord({ ...baseInput, formedAtMinute: 99 }), "формирование раньше события");
expectError(() => createPersonalMemoryRecord({ ...baseInput, importance: 101 }), "важность вне диапазона");
expectError(() => createPersonalMemoryRecord({ ...baseInput, emotionalValence: -101 }), "эмоциональная окраска вне диапазона");
expectError(() => createPersonalMemoryRecord({ ...baseInput, emotionalIntensity: -1 }), "отрицательная эмоциональная интенсивность");
expectError(() => createPersonalMemoryRecord({ ...baseInput, emotionalIntensity: 101 }), "эмоциональная интенсивность выше максимума");
expectError(() => createPersonalMemoryRecord({ ...baseInput, summary: " " }), "пустое содержание");
console.log("Валидация полей и временной последовательности: OK");

const original = { ...baseInput };
createPersonalMemoryRecord(baseInput);
if (baseInput.id !== original.id || baseInput.summary !== original.summary) {
    throw new Error("Фабрика изменила исходные входные данные.");
}
console.log("Исходные данные не изменяются: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
