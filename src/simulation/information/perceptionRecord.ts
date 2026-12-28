/**
 * Непосредственное восприятие конкретного NPC.
 *
 * Запись фиксирует доступное персонажу наблюдение, но не определяет,
 * правильно ли он понял увиденное и истинно ли его описание.
 * Субъективная интерпретация и оценка утверждений моделируются отдельно.
 */
export type PerceptionModality =
    | "visual"
    | "auditory"
    | "olfactory"
    | "tactile"
    | "gustatory"
    | "other";

export type PerceivedSubjectType =
    | "life_event"
    | "character"
    | "object"
    | "location"
    | "document"
    | "environment"
    | "unknown";

export interface PerceptionRecord {
    id: string;
    observerCharacterId: string;
    observedAtMinute: number;
    modality: PerceptionModality;
    subjectType: PerceivedSubjectType;
    /** ID воспринятого объекта, персонажа, места или события, если он известен. */
    subjectId?: string;
    /** Связь с объективным событием мира, если наблюдение относится к нему. */
    relatedLifeEventId?: string;
    /** Описание непосредственно воспринятого, без обязательной интерпретации. */
    description: string;
}

export interface CreatePerceptionRecordInput {
    id: string;
    observerCharacterId: string;
    observedAtMinute: number;
    modality: PerceptionModality;
    subjectType: PerceivedSubjectType;
    subjectId?: string;
    relatedLifeEventId?: string;
    description: string;
}

const PERCEPTION_MODALITIES: readonly PerceptionModality[] = [
    "visual",
    "auditory",
    "olfactory",
    "tactile",
    "gustatory",
    "other",
];

const PERCEIVED_SUBJECT_TYPES: readonly PerceivedSubjectType[] = [
    "life_event",
    "character",
    "object",
    "location",
    "document",
    "environment",
    "unknown",
];

/** Создаёт независимую запись восприятия без изменения мира или других записей. */
export function createPerceptionRecord(
    input: CreatePerceptionRecordInput,
): PerceptionRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные записи восприятия.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи восприятия должен быть непустой ID.");
    }
    if (
        typeof input.observerCharacterId !== "string" ||
        !input.observerCharacterId.trim()
    ) {
        throw new Error("У записи восприятия должен быть ID наблюдающего NPC.");
    }
    if (
        !Number.isInteger(input.observedAtMinute) ||
        input.observedAtMinute < 0
    ) {
        throw new Error("Время восприятия должно быть целым числом не меньше нуля.");
    }
    if (!PERCEPTION_MODALITIES.includes(input.modality)) {
        throw new Error("Указан неизвестный способ восприятия.");
    }
    if (!PERCEIVED_SUBJECT_TYPES.includes(input.subjectType)) {
        throw new Error("Указан неизвестный тип воспринимаемого объекта.");
    }
    if (
        input.subjectId !== undefined &&
        (typeof input.subjectId !== "string" || !input.subjectId.trim())
    ) {
        throw new Error("ID воспринимаемого объекта должен быть непустой строкой.");
    }
    if (
        input.relatedLifeEventId !== undefined &&
        (typeof input.relatedLifeEventId !== "string" ||
            !input.relatedLifeEventId.trim())
    ) {
        throw new Error("ID связанного жизненного события должен быть непустой строкой.");
    }
    if (typeof input.description !== "string" || !input.description.trim()) {
        throw new Error("Описание восприятия не может быть пустым.");
    }

    return {
        id: input.id.trim(),
        observerCharacterId: input.observerCharacterId.trim(),
        observedAtMinute: input.observedAtMinute,
        modality: input.modality,
        subjectType: input.subjectType,
        ...(input.subjectId === undefined ? {} : { subjectId: input.subjectId.trim() }),
        ...(input.relatedLifeEventId === undefined
            ? {}
            : { relatedLifeEventId: input.relatedLifeEventId.trim() }),
        description: input.description.trim(),
    };
}
