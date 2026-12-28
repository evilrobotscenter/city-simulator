import { InformationMessage } from "./informationMessage";
import {
    createInformationKnowledgeRecord,
    InformationKnowledgeRecord,
} from "./informationKnowledgeRecord";
import {
    createInformationProvenance,
    InformationProvenance,
} from "./informationProvenance";
import { MessageExposureRecord } from "./messageExposureRecord";

/**
 * Пакет записей, возникающих, когда NPC ознакомился с сообщением.
 *
 * Для каждого утверждения сообщения создаются отдельные происхождение
 * и запись получения информации. Это не означает, что NPC поверил утверждению.
 */
export interface MessageKnowledgeAcquisition {
    provenanceRecords: InformationProvenance[];
    knowledgeRecords: InformationKnowledgeRecord[];
}

export interface CreateMessageKnowledgeAcquisitionInput {
    /** Отдельный ID происхождения для каждого claimId сообщения, в том же порядке. */
    provenanceIds: readonly string[];
    /** Отдельный ID получения для каждого claimId сообщения, в том же порядке. */
    knowledgeRecordIds: readonly string[];
}

/**
 * Преобразует факт ознакомления с сообщением в индивидуальные записи получения
 * каждого содержащегося в нём утверждения.
 *
 * Функция не создаёт оценку достоверности и не меняет убеждения NPC.
 */
export function createMessageKnowledgeAcquisition(
    input: CreateMessageKnowledgeAcquisitionInput,
    exposure: MessageExposureRecord,
    message: InformationMessage,
): MessageKnowledgeAcquisition {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные получения знаний из сообщения.");
    }
    if (!exposure || typeof exposure !== "object") {
        throw new Error("Для получения знаний необходима запись ознакомления.");
    }
    if (!message || typeof message !== "object") {
        throw new Error("Для получения знаний необходимо исходное сообщение.");
    }
    if (
        typeof exposure.id !== "string" || !exposure.id.trim() ||
        typeof exposure.messageId !== "string" || !exposure.messageId.trim() ||
        typeof exposure.characterId !== "string" || !exposure.characterId.trim() ||
        !Number.isInteger(exposure.exposedAtMinute) || exposure.exposedAtMinute < 0
    ) {
        throw new Error("Запись ознакомления имеет некорректный формат.");
    }
    if (
        typeof message.id !== "string" || !message.id.trim() ||
        !Number.isInteger(message.createdAtMinute) || message.createdAtMinute < 0 ||
        !Array.isArray(message.claimIds) || message.claimIds.length === 0
    ) {
        throw new Error("Сообщение имеет некорректный формат.");
    }
    if (exposure.messageId !== message.id) {
        throw new Error("Запись ознакомления должна относиться к указанной версии сообщения.");
    }
    if (exposure.exposedAtMinute < message.createdAtMinute) {
        throw new Error("Ознакомление не может предшествовать созданию сообщения.");
    }
    if (
        !Array.isArray(input.provenanceIds) ||
        !Array.isArray(input.knowledgeRecordIds) ||
        input.provenanceIds.length !== message.claimIds.length ||
        input.knowledgeRecordIds.length !== message.claimIds.length
    ) {
        throw new Error("Для каждого утверждения сообщения нужны отдельные ID происхождения и получения.");
    }

    const validateIds = (ids: readonly string[], label: string): string[] => {
        const normalized = ids.map((id) => {
            if (typeof id !== "string" || !id.trim()) {
                throw new Error(`${label}: ID не может быть пустым.`);
            }
            return id.trim();
        });
        if (new Set(normalized).size !== normalized.length) {
            throw new Error(`${label}: ID не должны повторяться.`);
        }
        return normalized;
    };

    const provenanceIds = validateIds(input.provenanceIds, "Происхождение");
    const knowledgeRecordIds = validateIds(input.knowledgeRecordIds, "Получение информации");

    const provenanceRecords: InformationProvenance[] = [];
    const knowledgeRecords: InformationKnowledgeRecord[] = [];

    message.claimIds.forEach((claimId, index) => {
        const provenance = createInformationProvenance({
            id: provenanceIds[index],
            claimId,
            sourceType: "message",
            sourceId: message.id,
            createdAtMinute: exposure.exposedAtMinute,
        });

        const knowledge = createInformationKnowledgeRecord({
            id: knowledgeRecordIds[index],
            claimId,
            characterId: exposure.characterId,
            provenanceId: provenance.id,
            acquisitionMethod: "message",
            acquiredAtMinute: exposure.exposedAtMinute,
        });

        provenanceRecords.push(provenance);
        knowledgeRecords.push(knowledge);
    });

    return {
        provenanceRecords,
        knowledgeRecords,
    };
}
