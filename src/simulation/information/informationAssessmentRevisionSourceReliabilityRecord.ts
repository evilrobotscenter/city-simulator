import type { InformationAssessmentRevisionInputRecord } from "./informationAssessmentRevisionInputRecord";
import type { InformationVerification } from "./informationVerification";
import type { SourceReliabilityAssessment } from "./sourceReliabilityAssessment";

/**
 * Фиксирует, какую индивидуальную оценку надёжности проверяющего NPC
 * учитывал персонаж при пересмотре уверенности в утверждении.
 *
 * Это субъективное мнение получателя о проверяющем, а не объективная
 * характеристика проверяющего и не оценка качества конкретных свидетельств.
 */
export interface InformationAssessmentRevisionSourceReliabilityRecord {
    id: string;
    assessmentRevisionInputRecordId: string;
    assessmentRevisionId: string;
    claimId: string;
    evaluatorCharacterId: string;
    verifierCharacterId: string;
    sourceReliabilityAssessmentId: string;
    consideredAtMinute: number;
}

export interface CreateInformationAssessmentRevisionSourceReliabilityRecordInput {
    id: string;
}

/**
 * Связывает пересмотр уверенности с актуальной на тот момент субъективной
 * оценкой надёжности персонажа, выполнившего проверку.
 *
 * Не рассчитывает доверие и не меняет ни одну из связанных записей.
 */
export function createInformationAssessmentRevisionSourceReliabilityRecord(
    revisionInput: InformationAssessmentRevisionInputRecord,
    verification: InformationVerification,
    sourceReliabilityAssessment: SourceReliabilityAssessment,
    input: CreateInformationAssessmentRevisionSourceReliabilityRecordInput,
): InformationAssessmentRevisionSourceReliabilityRecord {
    if (
        !revisionInput ||
        typeof revisionInput !== "object" ||
        typeof revisionInput.id !== "string" ||
        !revisionInput.id.trim() ||
        typeof revisionInput.assessmentId !== "string" ||
        !revisionInput.assessmentId.trim() ||
        typeof revisionInput.claimId !== "string" ||
        !revisionInput.claimId.trim() ||
        typeof revisionInput.characterId !== "string" ||
        !revisionInput.characterId.trim() ||
        typeof revisionInput.verificationId !== "string" ||
        !revisionInput.verificationId.trim() ||
        !Number.isInteger(revisionInput.consideredAtMinute) ||
        revisionInput.consideredAtMinute < 0
    ) {
        throw new Error("Связь результата проверки с пересмотром содержит некорректные данные.");
    }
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
        throw new Error("Результат проверки содержит некорректные данные.");
    }
    if (
        revisionInput.verificationId !== verification.id ||
        revisionInput.claimId !== verification.claimId ||
        verification.verifiedAtMinute > revisionInput.consideredAtMinute
    ) {
        throw new Error("Результат проверки не соответствует пересмотру или произошёл позже него.");
    }
    if (
        !sourceReliabilityAssessment ||
        typeof sourceReliabilityAssessment !== "object" ||
        typeof sourceReliabilityAssessment.id !== "string" ||
        !sourceReliabilityAssessment.id.trim() ||
        typeof sourceReliabilityAssessment.sourceId !== "string" ||
        !sourceReliabilityAssessment.sourceId.trim() ||
        sourceReliabilityAssessment.sourceType !== "character" ||
        typeof sourceReliabilityAssessment.evaluatorCharacterId !== "string" ||
        !sourceReliabilityAssessment.evaluatorCharacterId.trim() ||
        typeof sourceReliabilityAssessment.perceivedReliability !== "number" ||
        !Number.isFinite(sourceReliabilityAssessment.perceivedReliability) ||
        sourceReliabilityAssessment.perceivedReliability < 0 ||
        sourceReliabilityAssessment.perceivedReliability > 100 ||
        !Number.isInteger(sourceReliabilityAssessment.assessedAtMinute) ||
        sourceReliabilityAssessment.assessedAtMinute < 0
    ) {
        throw new Error("Оценка надёжности проверяющего содержит некорректные данные.");
    }
    if (
        sourceReliabilityAssessment.sourceId !== verification.verifierCharacterId ||
        sourceReliabilityAssessment.evaluatorCharacterId !== revisionInput.characterId
    ) {
        throw new Error("Оценка надёжности должна принадлежать этому NPC и относиться к проверяющему.");
    }
    if (sourceReliabilityAssessment.assessedAtMinute > revisionInput.consideredAtMinute) {
        throw new Error("Нельзя учитывать оценку надёжности, созданную после пересмотра уверенности.");
    }
    if (!input || typeof input !== "object" || typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи влияния доверия на пересмотр должен быть непустой ID.");
    }

    const id = input.id.trim();
    if (
        id === revisionInput.id ||
        id === revisionInput.assessmentId ||
        id === verification.id ||
        id === sourceReliabilityAssessment.id
    ) {
        throw new Error("ID связи должен отличаться от ID всех связанных записей.");
    }

    return {
        id,
        assessmentRevisionInputRecordId: revisionInput.id,
        assessmentRevisionId: revisionInput.assessmentId,
        claimId: revisionInput.claimId,
        evaluatorCharacterId: revisionInput.characterId,
        verifierCharacterId: verification.verifierCharacterId,
        sourceReliabilityAssessmentId: sourceReliabilityAssessment.id,
        consideredAtMinute: revisionInput.consideredAtMinute,
    };
}
