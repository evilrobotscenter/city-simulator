/**
 * Запись о попытке проверить конкретное информационное утверждение.
 *
 * Результат проверки описывает полученные свидетельства, а не автоматически
 * устанавливает объективную истинность утверждения и не меняет уверенность NPC.
 * Для одного утверждения может существовать несколько независимых проверок.
 */
export type InformationVerificationMethod =
    | "direct_observation"
    | "independent_source"
    | "document_review"
    | "expert_consultation"
    | "practical_check"
    | "other";

export type InformationVerificationOutcome =
    | "supported"
    | "contradicted"
    | "inconclusive";

export interface InformationVerification {
    id: string;
    claimId: string;
    verifierCharacterId: string;
    method: InformationVerificationMethod;
    outcome: InformationVerificationOutcome;
    /** Ссылки на происхождение использованных свидетельств. */
    evidenceProvenanceIds: string[];
    verifiedAtMinute: number;
    notes?: string;
}

export interface CreateInformationVerificationInput {
    id: string;
    claimId: string;
    verifierCharacterId: string;
    method: InformationVerificationMethod;
    outcome: InformationVerificationOutcome;
    evidenceProvenanceIds: string[];
    verifiedAtMinute: number;
    notes?: string;
}

const VERIFICATION_METHODS: readonly InformationVerificationMethod[] = [
    "direct_observation",
    "independent_source",
    "document_review",
    "expert_consultation",
    "practical_check",
    "other",
];

const VERIFICATION_OUTCOMES: readonly InformationVerificationOutcome[] = [
    "supported",
    "contradicted",
    "inconclusive",
];

/**
 * Создаёт неизменяемую запись о проверке.
 * Подтверждение или опровержение требует хотя бы одного указанного свидетельства.
 */
export function createInformationVerification(
    input: CreateInformationVerificationInput,
): InformationVerification {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные проверки информации.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У проверки должен быть непустой ID.");
    }
    if (typeof input.claimId !== "string" || !input.claimId.trim()) {
        throw new Error("У проверки должен быть ID утверждения.");
    }
    if (
        typeof input.verifierCharacterId !== "string" ||
        !input.verifierCharacterId.trim()
    ) {
        throw new Error("У проверки должен быть ID проверяющего персонажа.");
    }
    if (!VERIFICATION_METHODS.includes(input.method)) {
        throw new Error("Указан неизвестный способ проверки информации.");
    }
    if (!VERIFICATION_OUTCOMES.includes(input.outcome)) {
        throw new Error("Указан неизвестный результат проверки информации.");
    }
    if (!Array.isArray(input.evidenceProvenanceIds)) {
        throw new Error("Свидетельства проверки должны быть представлены массивом ID происхождения.");
    }
    const evidenceProvenanceIds = input.evidenceProvenanceIds.map((id) => {
        if (typeof id !== "string" || !id.trim()) {
            throw new Error("ID происхождения свидетельства не может быть пустым.");
        }
        return id.trim();
    });
    if (new Set(evidenceProvenanceIds).size !== evidenceProvenanceIds.length) {
        throw new Error("Список свидетельств не должен содержать повторяющиеся ID.");
    }
    if (
        input.outcome !== "inconclusive" &&
        evidenceProvenanceIds.length === 0
    ) {
        throw new Error("Для подтверждения или опровержения требуется хотя бы одно свидетельство.");
    }
    if (
        !Number.isInteger(input.verifiedAtMinute) ||
        input.verifiedAtMinute < 0
    ) {
        throw new Error("Время проверки должно быть целым числом не меньше нуля.");
    }
    if (
        input.notes !== undefined &&
        (typeof input.notes !== "string" || !input.notes.trim())
    ) {
        throw new Error("Примечание к проверке должно быть непустой строкой.");
    }

    return {
        id: input.id.trim(),
        claimId: input.claimId.trim(),
        verifierCharacterId: input.verifierCharacterId.trim(),
        method: input.method,
        outcome: input.outcome,
        evidenceProvenanceIds,
        verifiedAtMinute: input.verifiedAtMinute,
        ...(input.notes === undefined ? {} : { notes: input.notes.trim() }),
    };
}
