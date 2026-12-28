/**
 * Происхождение информационного утверждения.
 *
 * Запись описывает, откуда взялись сведения, а не насколько они достоверны.
 * Доверие к источнику и оценка утверждения конкретным NPC — отдельные модели.
 */
export type InformationSourceType =
    | "life_event"
    | "perception"
    | "message"
    | "document"
    | "public_source"
    | "inference"
    | "unknown";

export interface InformationProvenance {
    id: string;
    claimId: string;
    sourceType: InformationSourceType;
    /** ID исходной сущности; для неизвестного источника может отсутствовать. */
    sourceId?: string;
    /** Предшествующие звенья происхождения, если информация получена не напрямую. */
    parentProvenanceIds: ReadonlyArray<string>;
    createdAtMinute: number;
}

export interface CreateInformationProvenanceInput {
    id: string;
    claimId: string;
    sourceType: InformationSourceType;
    sourceId?: string;
    parentProvenanceIds?: readonly string[];
    createdAtMinute: number;
}

const SOURCE_TYPES: readonly InformationSourceType[] = [
    "life_event",
    "perception",
    "message",
    "document",
    "public_source",
    "inference",
    "unknown",
];

/** Создаёт проверенную запись происхождения без изменения других записей. */
export function createInformationProvenance(
    input: CreateInformationProvenanceInput,
): InformationProvenance {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные происхождения информации.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи происхождения должен быть непустой ID.");
    }
    if (typeof input.claimId !== "string" || !input.claimId.trim()) {
        throw new Error("У записи происхождения должен быть ID утверждения.");
    }
    if (!SOURCE_TYPES.includes(input.sourceType)) {
        throw new Error("Указан неизвестный тип источника информации.");
    }
    if (
        input.sourceId !== undefined &&
        (typeof input.sourceId !== "string" || !input.sourceId.trim())
    ) {
        throw new Error("ID источника должен быть непустой строкой.");
    }
    const parentIds = input.parentProvenanceIds ?? [];
    if (!Array.isArray(parentIds)) {
        throw new Error("Список предыдущих звеньев происхождения должен быть массивом.");
    }
    const copiedParentIds = parentIds.map((parentId) => {
        if (typeof parentId !== "string" || !parentId.trim()) {
            throw new Error("ID предыдущего звена происхождения не может быть пустым.");
        }
        return parentId.trim();
    });
    if (new Set(copiedParentIds).size !== copiedParentIds.length) {
        throw new Error("Список предыдущих звеньев не должен содержать дубликаты.");
    }
    if (copiedParentIds.includes(input.id.trim())) {
        throw new Error("Запись происхождения не может ссылаться на саму себя.");
    }
    if (!Number.isInteger(input.createdAtMinute) || input.createdAtMinute < 0) {
        throw new Error("Время происхождения должно быть целым числом не меньше нуля.");
    }

    return {
        id: input.id.trim(),
        claimId: input.claimId.trim(),
        sourceType: input.sourceType,
        ...(input.sourceId === undefined ? {} : { sourceId: input.sourceId.trim() }),
        parentProvenanceIds: copiedParentIds,
        createdAtMinute: input.createdAtMinute,
    };
}
