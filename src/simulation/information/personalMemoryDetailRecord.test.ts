import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";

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
    id: "memory-date",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-date",
    occurredAtMinute: 100,
    formedAtMinute: 120,
    importance: 80,
    emotionalValence: 65,
    emotionalIntensity: 70,
    summary: "NPC сходил на свидание.",
});

const location = createPersonalMemoryDetailRecord(memory, {
    id: "detail-location",
    detailType: "location",
    content: "Небольшое кафе у набережной.",
    importance: 75,
    formedAtMinute: 120,
});
assert(location.memoryId === memory.id, "Связь с исходным воспоминанием: OK");
assert(location.characterId === memory.characterId, "Владелец детали: OK");
assert(location.detailType === "location", "Тип детали: OK");

const spokenWords = createPersonalMemoryDetailRecord(memory, {
    id: "detail-words",
    detailType: "spoken_words",
    content: "Собеседник предложил встретиться снова.",
    importance: 90,
    formedAtMinute: 125,
});
assert(spokenWords.formedAtMinute === 125, "Поддерживается отдельное время кодирования детали: OK");

const trimmed = createPersonalMemoryDetailRecord(memory, {
    id: " detail-trimmed ",
    detailType: "sensory_impression",
    content: "  Запах свежего кофе.  ",
    importance: 0,
    formedAtMinute: 120,
});
assert(trimmed.id === "detail-trimmed", "Нормализация ID: OK");
assert(trimmed.content === "Запах свежего кофе.", "Нормализация содержания: OK");
assert(trimmed.importance === 0, "Допускается минимальная важность детали: OK");

expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: " ",
        detailType: "action",
        content: "NPC улыбнулся.",
        importance: 50,
        formedAtMinute: 120,
    }),
    "пустой ID",
);
expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: "detail-invalid-type",
        detailType: "unknown" as never,
        content: "Текст",
        importance: 50,
        formedAtMinute: 120,
    }),
    "неизвестный тип",
);
expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: "detail-empty-content",
        detailType: "object",
        content: " ",
        importance: 50,
        formedAtMinute: 120,
    }),
    "пустое содержание",
);
expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: "detail-low-importance",
        detailType: "object",
        content: "Зонт.",
        importance: -1,
        formedAtMinute: 120,
    }),
    "важность ниже диапазона",
);
expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: "detail-high-importance",
        detailType: "object",
        content: "Зонт.",
        importance: 101,
        formedAtMinute: 120,
    }),
    "важность выше диапазона",
);
expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: "detail-before-memory",
        detailType: "sequence",
        content: "Сначала пришёл, потом сел.",
        importance: 50,
        formedAtMinute: 119,
    }),
    "деталь раньше формирования воспоминания",
);
expectError(
    () => createPersonalMemoryDetailRecord(memory, {
        id: "detail-fraction-time",
        detailType: "sequence",
        content: "Последовательность.",
        importance: 50,
        formedAtMinute: 120.5,
    }),
    "дробное время",
);

const memorySnapshot = { ...memory };
const input = {
    id: "detail-immutable",
    detailType: "action" as const,
    content: "NPC улыбнулся.",
    importance: 60,
    formedAtMinute: 130,
};
const detail = createPersonalMemoryDetailRecord(memory, input);
assert(
    memory.id === memorySnapshot.id &&
    memory.summary === memorySnapshot.summary &&
    memory.formedAtMinute === memorySnapshot.formedAtMinute,
    "Исходное воспоминание не изменяется: OK",
);
assert(input.content === "NPC улыбнулся." && detail.content === input.content, "Входные данные не изменяются: OK");

console.log("Создание и привязка структурированной детали: OK");
console.log("Типы деталей и отдельное время формирования: OK");
console.log("Нормализация строк и граничные значения: OK");
console.log("Валидация ID, типа, содержания, важности и времени: OK");
console.log("Неизменность исходного воспоминания и входных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
