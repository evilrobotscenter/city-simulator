import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryInterpretation } from "./personalMemoryInterpretation";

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
    emotionalIntensity: 55,
    summary: "Друг помог персонажу в трудной ситуации.",
});

const first = createPersonalMemoryInterpretation(memory, {
    id: "interpretation-1",
    interpretation: "Он помог мне, потому что дорожит нашей дружбой.",
    interpretedAtMinute: 125,
});
assert(first.memoryId === memory.id, "Связь с личным воспоминанием: OK");
assert(first.characterId === memory.characterId, "Интерпретация принадлежит владельцу воспоминания: OK");
assert(first.previousInterpretationId === undefined, "Первичная интерпретация не имеет предыдущей версии: OK");

const revised = createPersonalMemoryInterpretation(
    memory,
    {
        id: "interpretation-2",
        interpretation: "Возможно, он рассчитывал получить ответную услугу.",
        interpretedAtMinute: 180,
        revisionReason: "Позже выяснились обстоятельства его поступка.",
    },
    first,
);
assert(revised.previousInterpretationId === first.id, "Связь с предыдущей интерпретацией: OK");
assert(revised.interpretation !== first.interpretation, "Содержание интерпретации может измениться: OK");
assert(first.interpretation === "Он помог мне, потому что дорожит нашей дружбой.", "Предыдущая интерпретация остаётся неизменной: OK");
assert(
    revised.revisionReason === "Позже выяснились обстоятельства его поступка.",
    "Сохранение причины пересмотра: OK",
);

const trimmed = createPersonalMemoryInterpretation(memory, {
    id: " interpretation-3 ",
    interpretation: "  Новое понимание события.  ",
    interpretedAtMinute: 200,
});
assert(trimmed.id === "interpretation-3", "Нормализация ID: OK");
assert(trimmed.interpretation === "Новое понимание события.", "Нормализация текста: OK");

expectError(
    () => createPersonalMemoryInterpretation(memory, {
        id: " ",
        interpretation: "Текст",
        interpretedAtMinute: 125,
    }),
    "пустой ID",
);
expectError(
    () => createPersonalMemoryInterpretation(memory, {
        id: "interpretation-invalid",
        interpretation: " ",
        interpretedAtMinute: 125,
    }),
    "пустое описание",
);
expectError(
    () => createPersonalMemoryInterpretation(memory, {
        id: "interpretation-early",
        interpretation: "Слишком рано",
        interpretedAtMinute: 119,
    }),
    "интерпретация раньше формирования воспоминания",
);
expectError(
    () => createPersonalMemoryInterpretation(memory, {
        id: "interpretation-fraction",
        interpretation: "Дробное время",
        interpretedAtMinute: 125.5,
    }),
    "дробное время",
);
expectError(
    () => createPersonalMemoryInterpretation(memory, {
        id: "interpretation-empty-reason",
        interpretation: "Текст",
        interpretedAtMinute: 125,
        revisionReason: " ",
    }),
    "пустая причина пересмотра",
);
expectError(
    () => createPersonalMemoryInterpretation(
        memory,
        {
            id: "interpretation-wrong-owner",
            interpretation: "Чужая интерпретация",
            interpretedAtMinute: 180,
        },
        { ...first, characterId: "npc-2" },
    ),
    "другой NPC",
);
expectError(
    () => createPersonalMemoryInterpretation(
        memory,
        {
            id: "interpretation-wrong-memory",
            interpretation: "Другое воспоминание",
            interpretedAtMinute: 180,
        },
        { ...first, memoryId: "memory-2" },
    ),
    "другое воспоминание",
);
expectError(
    () => createPersonalMemoryInterpretation(
        memory,
        {
            id: first.id,
            interpretation: "Повторный ID",
            interpretedAtMinute: 180,
        },
        first,
    ),
    "повторный ID",
);
expectError(
    () => createPersonalMemoryInterpretation(
        memory,
        {
            id: "interpretation-time-reversal",
            interpretation: "Возврат назад",
            interpretedAtMinute: 124,
        },
        first,
    ),
    "время раньше предыдущей интерпретации",
);

const memorySnapshot = { ...memory };
createPersonalMemoryInterpretation(memory, {
    id: "interpretation-4",
    interpretation: "Проверка неизменности.",
    interpretedAtMinute: 220,
});
assert(
    memory.id === memorySnapshot.id &&
    memory.summary === memorySnapshot.summary &&
    memory.formedAtMinute === memorySnapshot.formedAtMinute,
    "Исходное воспоминание не изменяется: OK",
);

console.log("Создание субъективной интерпретации: OK");
console.log("Связь с владельцем и воспоминанием: OK");
console.log("Пересмотр и сохранение истории: OK");
console.log("Нормализация и валидация полей: OK");
console.log("Хронологические ограничения: OK");
console.log("Неизменность исходного воспоминания: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
