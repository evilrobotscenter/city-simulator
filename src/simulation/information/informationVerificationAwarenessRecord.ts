import type { InformationVerification } from "./informationVerification";

/**
 * Канал, через который NPC узнал о конкретной попытке проверки и её результате.
 * own_verification означает, что персонаж сам выполнил эту проверку.
 */
export type InformationVerificationAwarenessSourceType =
    | "own_verification"
    | "conversation"
    | "message"
    | "document"
    | "public_source"
    | "other";

/**
 * Факт осведомлённости NPC о конкретном результате проверки.
 *
 * Знание исходного утверждения и осведомлённость о том, как его проверяли,
 * — разные факты. Эта запись не означает, что NPC согласился с результатом.
 */
export interface InformationVerificationAwarenessRecord {
    id: string;
    verificationId: string;
    claimId: string;
    characterId: string;
    sourceType: InformationVerificationAwarenessSourceType;
    sourceId?: string;
    acquiredAtMinute: number;
}

export interface CreateInformationVerificationAwarenessRecordInput {
    id: string;
    sourceType: InformationVerificationAwarenessSourceType;
    sourceId?: string;
    acquiredAtMinute: number;
}

const SOURCE_TYPES: readonly InformationVerificationAwarenessSourceType[] = [
    "own_verification",
    "conversation",
    "message",
    "document",
    "public_source",
    "other",
];

/**
 * Фиксирует, что конкретный NPC узнал о результате проверки.
 *
 * Функция не меняет InformationAssessment, не устанавливает доверие
 * к проверяющему и не трактует осведомлённость как согласие с результатом.
 */
export function createInformationVerificationAwarenessRecord(
    verification: InformationVerification,
    characterId: string,
    input: CreateInformationVerificationAwarenessRecordInput,
): InformationVerificationAwarenessRecord {
    if (
        !verification ||
        typeof verification !== "object" ||
        typeof verification.id !== "string" ||
        !verification.id.trim() ||
        typeof verification.claimId !== "string" ||
        !verification.claimId.trim() ||
        typeof verification.verifierCharacterId !== "string" ||
        !verification.verifierCharacterId.trim() ||
        !["direct_observation", "independent_source", "document_review", "expert_consultation", "practical_check", "other"].includes(verification.method) ||
        !["supported", "contradicted", "inconclusive"].includes(verification.outcome) ||
        !Number.isInteger(verification.verifiedAtMinute) ||
        verification.verifiedAtMinute < 0
    ) {
        throw new Error("Запись проверки содержит некорректные данные.");
    }
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("Для осведомлённости о проверке требуется ID NPC.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные осведомлённости о проверке.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи осведомлённости должен быть непустой ID.");
    }
    if (!SOURCE_TYPES.includes(input.sourceType)) {
        throw new Error("Указан неизвестный способ получения результата проверки.");
    }
    if (
        input.sourceId !== undefined &&
        (typeof input.sourceId !== "string" || !input.sourceId.trim())
    ) {
        throw new Error("ID источника получения результата должен быть непустой строкой.");
    }
    if (input.sourceType === "own_verification") {
        if (input.sourceId !== undefined) {
            throw new Error("Для собственной проверки не требуется внешний ID источника.");
        }
        if (characterId.trim() !== verification.verifierCharacterId.trim()) {
            throw new Error("Собственную проверку может фиксировать только выполнивший её NPC.");
        }
        if (input.acquiredAtMinute !== verification.verifiedAtMinute) {
            throw new Error("Осведомлённость о собственной проверке фиксируется в момент её выполнения.");
        }
    } else if (input.sourceId === undefined) {
        throw new Error("Для внешнего получения результата проверки требуется ID источника.");
    }
    if (
        !Number.isInteger(input.acquiredAtMinute) ||
        input.acquiredAtMinute < verification.verifiedAtMinute
    ) {
        throw new Error("NPC не может узнать результат раньше завершения проверки.");
    }
    if (
        input.id.trim() === verification.id.trim() ||
        input.id.trim() === characterId.trim()
    ) {
        throw new Error("ID записи осведомлённости должен отличаться от ID проверки и NPC.");
    }

    return {
        id: input.id.trim(),
        verificationId: verification.id.trim(),
        claimId: verification.claimId.trim(),
        characterId: characterId.trim(),
        sourceType: input.sourceType,
        ...(input.sourceId === undefined ? {} : { sourceId: input.sourceId.trim() }),
        acquiredAtMinute: input.acquiredAtMinute,
    };
}
