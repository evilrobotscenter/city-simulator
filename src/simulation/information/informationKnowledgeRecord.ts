/**
 * Факт получения конкретным NPC определённого информационного утверждения.
 *
 * Запись означает, что информация достигла персонажа, но не означает,
 * что он поверил ей, признал достоверной или сохранил в долговременной памяти.
 * Повторное получение того же утверждения создаёт отдельную запись.
 */
export type InformationAcquisitionMethod =
    | "direct_observation"
    | "conversation"
    | "message"
    | "document"
    | "public_source"
    | "inference"
    | "other";

export interface InformationKnowledgeRecord {
    id: string;
    claimId: string;
    characterId: string;
    /** Происхождение конкретного полученного сведения. */
    provenanceId: string;
    acquisitionMethod: InformationAcquisitionMethod;
    acquiredAtMinute: number;
}

export interface CreateInformationKnowledgeRecordInput {
    id: string;
    claimId: string;
    characterId: string;
    provenanceId: string;
    acquisitionMethod: InformationAcquisitionMethod;
    acquiredAtMinute: number;
}

const ACQUISITION_METHODS: readonly InformationAcquisitionMethod[] = [
    "direct_observation",
    "conversation",
    "message",
    "document",
    "public_source",
    "inference",
    "other",
];

/**
 * Создаёт отдельную запись о получении информации NPC.
 * Проверка существования связанных сущностей выполняется уровнем хранилища.
 */
export function createInformationKnowledgeRecord(
    input: CreateInformationKnowledgeRecordInput,
): InformationKnowledgeRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные получения информации.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи получения информации должен быть непустой ID.");
    }
    if (typeof input.claimId !== "string" || !input.claimId.trim()) {
        throw new Error("У записи получения информации должен быть ID утверждения.");
    }
    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error("У записи получения информации должен быть ID персонажа.");
    }
    if (typeof input.provenanceId !== "string" || !input.provenanceId.trim()) {
        throw new Error("У записи получения информации должен быть ID происхождения.");
    }
    if (!ACQUISITION_METHODS.includes(input.acquisitionMethod)) {
        throw new Error("Указан неизвестный способ получения информации.");
    }
    if (
        !Number.isInteger(input.acquiredAtMinute) ||
        input.acquiredAtMinute < 0
    ) {
        throw new Error("Время получения информации должно быть целым числом не меньше нуля.");
    }

    return {
        id: input.id.trim(),
        claimId: input.claimId.trim(),
        characterId: input.characterId.trim(),
        provenanceId: input.provenanceId.trim(),
        acquisitionMethod: input.acquisitionMethod,
        acquiredAtMinute: input.acquiredAtMinute,
    };
}
