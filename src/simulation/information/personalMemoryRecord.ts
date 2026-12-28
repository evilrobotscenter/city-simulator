/**
 * Индивидуальное долговременное воспоминание NPC.
 *
 * Запись фиксирует, что персонаж сохранил определённое содержание в памяти.
 * Сам факт получения информации или участия в событии не создаёт воспоминание
 * автоматически: решение о запоминании относится к отдельной логике.
 */
export type PersonalMemorySourceType =
    | "life_event"
    | "perception"
    | "interpretation"
    | "knowledge_record"
    | "conversation"
    | "other";

export interface PersonalMemoryRecord {
    id: string;
    characterId: string;
    sourceType: PersonalMemorySourceType;
    sourceId: string;
    /** Время исходного события или информации. */
    occurredAtMinute: number;
    /** Время, когда воспоминание сформировалось в памяти NPC. */
    formedAtMinute: number;
    /** Субъективная важность воспоминания: 0 — минимальная, 100 — максимальная. */
    importance: number;
    /** Эмоциональная окраска: -100 — негативная, 100 — позитивная. */
    emotionalValence: number;
    /** Сила переживания: 0 — отсутствует, 100 — предельно сильное. */
    emotionalIntensity: number;
    /** Содержание воспоминания с точки зрения самого NPC. */
    summary: string;
}

export interface CreatePersonalMemoryRecordInput {
    id: string;
    characterId: string;
    sourceType: PersonalMemorySourceType;
    sourceId: string;
    occurredAtMinute: number;
    formedAtMinute: number;
    importance: number;
    emotionalValence: number;
    emotionalIntensity: number;
    summary: string;
}

const PERSONAL_MEMORY_SOURCE_TYPES: readonly PersonalMemorySourceType[] = [
    "life_event",
    "perception",
    "interpretation",
    "knowledge_record",
    "conversation",
    "other",
];

/** Создаёт независимую запись личного воспоминания без изменения источника. */
export function createPersonalMemoryRecord(
    input: CreatePersonalMemoryRecordInput,
): PersonalMemoryRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные личного воспоминания.");
    }

    const requiredIds: Array<[string, string]> = [
        [input.id, "ID воспоминания"],
        [input.characterId, "ID персонажа"],
        [input.sourceId, "ID источника воспоминания"],
    ];
    for (const [value, label] of requiredIds) {
        if (typeof value !== "string" || !value.trim()) {
            throw new Error(`${label} должен быть непустой строкой.`);
        }
    }

    if (!PERSONAL_MEMORY_SOURCE_TYPES.includes(input.sourceType)) {
        throw new Error("Указан неизвестный тип источника воспоминания.");
    }
    if (
        !Number.isInteger(input.occurredAtMinute) ||
        input.occurredAtMinute < 0
    ) {
        throw new Error("Время исходного события должно быть целым числом не меньше нуля.");
    }
    if (
        !Number.isInteger(input.formedAtMinute) ||
        input.formedAtMinute < input.occurredAtMinute
    ) {
        throw new Error("Воспоминание не может сформироваться раньше исходного события.");
    }
    if (
        typeof input.importance !== "number" ||
        !Number.isFinite(input.importance) ||
        input.importance < 0 ||
        input.importance > 100
    ) {
        throw new Error("Важность воспоминания должна быть числом от 0 до 100.");
    }
    if (
        typeof input.emotionalValence !== "number" ||
        !Number.isFinite(input.emotionalValence) ||
        input.emotionalValence < -100 ||
        input.emotionalValence > 100
    ) {
        throw new Error("Эмоциональная окраска должна быть числом от -100 до 100.");
    }
    if (
        typeof input.emotionalIntensity !== "number" ||
        !Number.isFinite(input.emotionalIntensity) ||
        input.emotionalIntensity < 0 ||
        input.emotionalIntensity > 100
    ) {
        throw new Error("Эмоциональная интенсивность должна быть числом от 0 до 100.");
    }
    if (typeof input.summary !== "string" || !input.summary.trim()) {
        throw new Error("Содержание воспоминания не может быть пустым.");
    }

    return {
        id: input.id.trim(),
        characterId: input.characterId.trim(),
        sourceType: input.sourceType,
        sourceId: input.sourceId.trim(),
        occurredAtMinute: input.occurredAtMinute,
        formedAtMinute: input.formedAtMinute,
        importance: input.importance,
        emotionalValence: input.emotionalValence,
        emotionalIntensity: input.emotionalIntensity,
        summary: input.summary.trim(),
    };
}
