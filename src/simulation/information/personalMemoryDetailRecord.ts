import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Тип отдельной детали, которую NPC сохранил в составе личного воспоминания.
 * Деталь описывает субъективно закодированное содержание, а не объективную
 * запись события и не гарантированно точный факт.
 */
export type PersonalMemoryDetailType =
    | "participant"
    | "location"
    | "action"
    | "object"
    | "spoken_words"
    | "sensory_impression"
    | "sequence"
    | "emotional_impression"
    | "other";

/**
 * Отдельная атомарная деталь личного воспоминания.
 *
 * Запись фиксирует, что именно было сохранено NPC при формировании памяти.
 * Последующее забывание и реконструкция будут моделироваться отдельными
 * сущностями и не должны изменять эту исходную запись.
 */
export interface PersonalMemoryDetailRecord {
    id: string;
    memoryId: string;
    characterId: string;
    detailType: PersonalMemoryDetailType;
    /** Содержание детали в субъективной памяти NPC. */
    content: string;
    /** Значимость этой детали для сохранения, диапазон 0..100. */
    importance: number;
    /** Момент кодирования детали; не может предшествовать формированию памяти. */
    formedAtMinute: number;
}

export interface CreatePersonalMemoryDetailRecordInput {
    id: string;
    detailType: PersonalMemoryDetailType;
    content: string;
    importance: number;
    formedAtMinute: number;
}

const PERSONAL_MEMORY_DETAIL_TYPES: readonly PersonalMemoryDetailType[] = [
    "participant",
    "location",
    "action",
    "object",
    "spoken_words",
    "sensory_impression",
    "sequence",
    "emotional_impression",
    "other",
];

/** Создаёт отдельную деталь уже сформированного личного воспоминания. */
export function createPersonalMemoryDetailRecord(
    memory: PersonalMemoryRecord,
    input: CreatePersonalMemoryDetailRecordInput,
): PersonalMemoryDetailRecord {
    if (!memory || typeof memory !== "object") {
        throw new Error("Для создания детали требуется личное воспоминание.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные детали воспоминания.");
    }
    if (
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0
    ) {
        throw new Error("Запись личного воспоминания содержит некорректные данные.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У детали воспоминания должен быть непустой ID.");
    }
    if (!PERSONAL_MEMORY_DETAIL_TYPES.includes(input.detailType)) {
        throw new Error("Указан неизвестный тип детали воспоминания.");
    }
    if (typeof input.content !== "string" || !input.content.trim()) {
        throw new Error("Содержание детали воспоминания не может быть пустым.");
    }
    if (
        !Number.isFinite(input.importance) ||
        input.importance < 0 ||
        input.importance > 100
    ) {
        throw new Error("Важность детали должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.formedAtMinute) ||
        input.formedAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Деталь не может сформироваться раньше личного воспоминания.");
    }

    return {
        id: input.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        detailType: input.detailType,
        content: input.content.trim(),
        importance: input.importance,
        formedAtMinute: input.formedAtMinute,
    };
}
