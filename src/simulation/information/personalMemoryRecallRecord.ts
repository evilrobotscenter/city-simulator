import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Тип повода, который вызвал извлечение личного воспоминания.
 *
 * Запись фиксирует сам факт обращения NPC к воспоминанию, но не меняет
 * его важность, эмоциональную окраску или содержание.
 */
export type PersonalMemoryRecallTriggerType =
    | "conversation"
    | "person"
    | "location"
    | "life_event"
    | "object"
    | "sensory_cue"
    | "deliberate_reflection"
    | "other";

/**
 * Факт извлечения конкретного личного воспоминания NPC.
 *
 * Повторное извлечение создаёт новую запись. Оно не означает, что
 * воспоминание обязательно стало точнее или эмоционально сильнее:
 * последствия повторного обращения к памяти рассчитываются отдельно.
 */
export interface PersonalMemoryRecallRecord {
    id: string;
    memoryId: string;
    characterId: string;
    recalledAtMinute: number;
    triggerType: PersonalMemoryRecallTriggerType;
    /** ID события, человека, места или объекта, вызвавшего воспоминание. */
    triggerSourceId?: string;
}

export interface CreatePersonalMemoryRecallRecordInput {
    id: string;
    recalledAtMinute: number;
    triggerType: PersonalMemoryRecallTriggerType;
    triggerSourceId?: string;
}

const PERSONAL_MEMORY_RECALL_TRIGGER_TYPES: readonly PersonalMemoryRecallTriggerType[] = [
    "conversation",
    "person",
    "location",
    "life_event",
    "object",
    "sensory_cue",
    "deliberate_reflection",
    "other",
];

/**
 * Создаёт запись извлечения воспоминания, принадлежащего указанному NPC.
 * Не изменяет исходное воспоминание и не оценивает точность воспроизведения.
 */
export function createPersonalMemoryRecallRecord(
    memory: PersonalMemoryRecord,
    input: CreatePersonalMemoryRecallRecordInput,
): PersonalMemoryRecallRecord {
    if (!memory || typeof memory !== "object") {
        throw new Error("Для извлечения требуется личное воспоминание.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные извлечения воспоминания.");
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
        throw new Error("У записи извлечения должен быть непустой ID.");
    }
    if (
        !Number.isInteger(input.recalledAtMinute) ||
        input.recalledAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Воспоминание нельзя извлечь раньше момента его формирования.");
    }
    if (!PERSONAL_MEMORY_RECALL_TRIGGER_TYPES.includes(input.triggerType)) {
        throw new Error("Указан неизвестный тип повода для извлечения воспоминания.");
    }
    if (
        input.triggerSourceId !== undefined &&
        (typeof input.triggerSourceId !== "string" || !input.triggerSourceId.trim())
    ) {
        throw new Error("ID источника повода должен быть непустой строкой.");
    }

    return {
        id: input.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        recalledAtMinute: input.recalledAtMinute,
        triggerType: input.triggerType,
        ...(input.triggerSourceId === undefined
            ? {}
            : { triggerSourceId: input.triggerSourceId.trim() }),
    };
}
