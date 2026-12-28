import type { PersonalMemoryDetailFragmentDistortionRecord } from "./personalMemoryDetailFragmentDistortionRecord";

/**
 * Тип сущности, которая могла повлиять на возникновение конкретного искажения.
 * Ссылка фиксирует заявленный источник влияния, но не доказывает причинность.
 */
export type PersonalMemoryDetailFragmentDistortionOriginSourceType =
    | "personal_memory"
    | "perception"
    | "message"
    | "conversation"
    | "information_claim"
    | "inference"
    | "unknown";

/** Роль источника в формировании искажённой версии. */
export type PersonalMemoryDetailFragmentDistortionOriginRole =
    | "association"
    | "external_suggestion"
    | "borrowed_detail"
    | "retelling_context"
    | "other";

/**
 * Неизменяемая ссылка на один источник влияния для одной версии искажения.
 *
 * У искажения может быть несколько таких записей. characterId обозначает
 * NPC, чьё воспоминание искажено, а не автора внешнего сообщения.
 */
export interface PersonalMemoryDetailFragmentDistortionOriginRecord {
    id: string;
    distortionRecordId: string;
    characterId: string;
    sourceType: PersonalMemoryDetailFragmentDistortionOriginSourceType;
    sourceId?: string;
    role: PersonalMemoryDetailFragmentDistortionOriginRole;
    recordedAtMinute: number;
}

export interface CreatePersonalMemoryDetailFragmentDistortionOriginRecordInput {
    id: string;
    sourceType: PersonalMemoryDetailFragmentDistortionOriginSourceType;
    sourceId?: string;
    role: PersonalMemoryDetailFragmentDistortionOriginRole;
    recordedAtMinute: number;
}

const SOURCE_TYPES: readonly PersonalMemoryDetailFragmentDistortionOriginSourceType[] = [
    "personal_memory",
    "perception",
    "message",
    "conversation",
    "information_claim",
    "inference",
    "unknown",
];

const ORIGIN_ROLES: readonly PersonalMemoryDetailFragmentDistortionOriginRole[] = [
    "association",
    "external_suggestion",
    "borrowed_detail",
    "retelling_context",
    "other",
];

/**
 * Фиксирует один заявленный источник влияния на версию искажения.
 *
 * Функция не проверяет содержимое источника, не доказывает причинность,
 * не объединяет источники и не изменяет запись искажения.
 */
export function createPersonalMemoryDetailFragmentDistortionOriginRecord(
    distortion: PersonalMemoryDetailFragmentDistortionRecord,
    input: CreatePersonalMemoryDetailFragmentDistortionOriginRecordInput,
): PersonalMemoryDetailFragmentDistortionOriginRecord {
    if (
        !distortion ||
        typeof distortion !== "object" ||
        typeof distortion.id !== "string" ||
        !distortion.id.trim() ||
        typeof distortion.characterId !== "string" ||
        !distortion.characterId.trim() ||
        typeof distortion.distortedContent !== "string" ||
        !distortion.distortedContent.trim() ||
        !Number.isInteger(distortion.distortedAtMinute) ||
        distortion.distortedAtMinute < 0
    ) {
        throw new Error("Запись искажения содержит некорректные данные.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные происхождения искажения.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи происхождения искажения должен быть непустой ID.");
    }
    if (!SOURCE_TYPES.includes(input.sourceType)) {
        throw new Error("Указан неизвестный тип источника влияния.");
    }
    if (!ORIGIN_ROLES.includes(input.role)) {
        throw new Error("Указана неизвестная роль источника влияния.");
    }
    if (
        input.sourceId !== undefined &&
        (typeof input.sourceId !== "string" || !input.sourceId.trim())
    ) {
        throw new Error("ID источника влияния должен быть непустой строкой.");
    }
    if (input.sourceType === "unknown" && input.sourceId !== undefined) {
        throw new Error("Для неизвестного источника нельзя указывать ID.");
    }
    if (input.sourceType !== "unknown" && input.sourceId === undefined) {
        throw new Error("Для известного типа источника требуется ID исходной сущности.");
    }
    if (
        !Number.isInteger(input.recordedAtMinute) ||
        input.recordedAtMinute < distortion.distortedAtMinute
    ) {
        throw new Error("Происхождение искажения нельзя зафиксировать раньше самой версии искажения.");
    }
    if (input.id.trim() === distortion.id.trim()) {
        throw new Error("ID происхождения должен отличаться от ID записи искажения.");
    }

    return {
        id: input.id.trim(),
        distortionRecordId: distortion.id.trim(),
        characterId: distortion.characterId.trim(),
        sourceType: input.sourceType,
        ...(input.sourceId === undefined ? {} : { sourceId: input.sourceId.trim() }),
        role: input.role,
        recordedAtMinute: input.recordedAtMinute,
    };
}
