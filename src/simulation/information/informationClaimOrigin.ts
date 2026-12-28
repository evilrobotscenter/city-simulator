/**
 * Основание, на котором было сформулировано информационное утверждение.
 *
 * Claim origin отвечает на вопрос «почему и на основании чего появилось
 * это утверждение?». InformationProvenance отдельно описывает цепочку
 * последующей передачи и происхождения сведений между источниками.
 */
export type InformationClaimOriginType =
    | "life_event"
    | "perception"
    | "interpretation"
    | "testimony"
    | "document"
    | "inference"
    | "unknown";

export interface InformationClaimOrigin {
    id: string;
    claimId: string;
    /** NPC, сформулировавший утверждение; отсутствует для безличных источников. */
    authorCharacterId?: string;
    originType: InformationClaimOriginType;
    /** ID события, восприятия, интерпретации, сообщения или документа-основания. */
    originRecordId?: string;
    createdAtMinute: number;
}

export interface CreateInformationClaimOriginInput {
    id: string;
    claimId: string;
    authorCharacterId?: string;
    originType: InformationClaimOriginType;
    originRecordId?: string;
    createdAtMinute: number;
}

const CLAIM_ORIGIN_TYPES: readonly InformationClaimOriginType[] = [
    "life_event",
    "perception",
    "interpretation",
    "testimony",
    "document",
    "inference",
    "unknown",
];

/** Создаёт запись основания утверждения без изменения самого утверждения. */
export function createInformationClaimOrigin(
    input: CreateInformationClaimOriginInput,
): InformationClaimOrigin {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные основания утверждения.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У основания утверждения должен быть непустой ID.");
    }
    if (typeof input.claimId !== "string" || !input.claimId.trim()) {
        throw new Error("У основания утверждения должен быть ID утверждения.");
    }
    if (!CLAIM_ORIGIN_TYPES.includes(input.originType)) {
        throw new Error("Указан неизвестный тип основания утверждения.");
    }
    if (
        input.authorCharacterId !== undefined &&
        (typeof input.authorCharacterId !== "string" ||
            !input.authorCharacterId.trim())
    ) {
        throw new Error("ID автора утверждения должен быть непустой строкой.");
    }
    if (
        input.originRecordId !== undefined &&
        (typeof input.originRecordId !== "string" ||
            !input.originRecordId.trim())
    ) {
        throw new Error("ID исходной записи должен быть непустой строкой.");
    }
    if (
        !Number.isInteger(input.createdAtMinute) ||
        input.createdAtMinute < 0
    ) {
        throw new Error("Время основания утверждения должно быть целым числом не меньше нуля.");
    }

    return {
        id: input.id.trim(),
        claimId: input.claimId.trim(),
        ...(input.authorCharacterId === undefined
            ? {}
            : { authorCharacterId: input.authorCharacterId.trim() }),
        originType: input.originType,
        ...(input.originRecordId === undefined
            ? {}
            : { originRecordId: input.originRecordId.trim() }),
        createdAtMinute: input.createdAtMinute,
    };
}
