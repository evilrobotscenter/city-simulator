import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Тип стимула, который может служить ассоциативным ключом для воспоминания.
 * Один стимул может быть связан с несколькими воспоминаниями одного NPC.
 */
export type PersonalMemoryAssociationCueType =
    | "person"
    | "location"
    | "object"
    | "life_event"
    | "sensory_cue"
    | "conversation_topic";

/**
 * Источник, на основании которого сформировалась ассоциация.
 * Это происхождение связи, а не оценка её надёжности или силы.
 */
export type PersonalMemoryAssociationSourceType =
    | "life_event"
    | "perception"
    | "conversation"
    | "deliberate_link"
    | "other";

/**
 * Ассоциация между личным воспоминанием NPC и конкретным стимулом.
 *
 * Запись принадлежит тому же NPC, которому принадлежит воспоминание.
 * Несколько воспоминаний могут ссылаться на один cue, формируя сеть
 * ассоциаций через общих людей, места, предметы и другие стимулы.
 */
export interface PersonalMemoryAssociationRecord {
    id: string;
    memoryId: string;
    characterId: string;
    cueType: PersonalMemoryAssociationCueType;
    /** Стабильный ID сущности или нормализованного сенсорного/тематического ключа. */
    cueId: string;
    /** Сила связи: 0 — практически не влияет, 100 — очень сильная ассоциация. */
    strength: number;
    sourceType: PersonalMemoryAssociationSourceType;
    sourceId: string;
    formedAtMinute: number;
}

export interface CreatePersonalMemoryAssociationRecordInput {
    id: string;
    cueType: PersonalMemoryAssociationCueType;
    cueId: string;
    strength: number;
    sourceType: PersonalMemoryAssociationSourceType;
    sourceId: string;
    formedAtMinute: number;
}

const CUE_TYPES: readonly PersonalMemoryAssociationCueType[] = [
    "person",
    "location",
    "object",
    "life_event",
    "sensory_cue",
    "conversation_topic",
];

const SOURCE_TYPES: readonly PersonalMemoryAssociationSourceType[] = [
    "life_event",
    "perception",
    "conversation",
    "deliberate_link",
    "other",
];

/**
 * Создаёт ассоциативную связь для конкретного воспоминания и его владельца.
 *
 * Функция не ищет воспоминания, не оценивает вероятность извлечения,
 * не создаёт связи автоматически и не меняет исходное воспоминание.
 * Повторяющиеся связи и изменение их силы контролирует вызывающая система.
 */
export function createPersonalMemoryAssociationRecord(
    memory: PersonalMemoryRecord,
    input: CreatePersonalMemoryAssociationRecordInput,
): PersonalMemoryAssociationRecord {
    if (
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0
    ) {
        throw new Error("Для ассоциации требуется корректное личное воспоминание.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные ассоциации воспоминания.");
    }

    const requiredIds: Array<[string, string]> = [
        [input.id, "ID ассоциации"],
        [input.cueId, "ID ассоциативного стимула"],
        [input.sourceId, "ID источника формирования ассоциации"],
    ];
    for (const [value, label] of requiredIds) {
        if (typeof value !== "string" || !value.trim()) {
            throw new Error(`${label} должен быть непустой строкой.`);
        }
    }

    if (!CUE_TYPES.includes(input.cueType)) {
        throw new Error("Указан неизвестный тип ассоциативного стимула.");
    }
    if (!SOURCE_TYPES.includes(input.sourceType)) {
        throw new Error("Указан неизвестный источник формирования ассоциации.");
    }
    if (
        !Number.isFinite(input.strength) ||
        input.strength < 0 ||
        input.strength > 100
    ) {
        throw new Error("Сила ассоциации должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.formedAtMinute) ||
        input.formedAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Ассоциация не может сформироваться раньше воспоминания.");
    }

    return {
        id: input.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        cueType: input.cueType,
        cueId: input.cueId.trim(),
        strength: input.strength,
        sourceType: input.sourceType,
        sourceId: input.sourceId.trim(),
        formedAtMinute: input.formedAtMinute,
    };
}
