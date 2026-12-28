import type { InformationProvenance } from "./informationProvenance";
import type { InformationVerification } from "./informationVerification";

/**
 * Субъективная оценка конкретным NPC связи происхождения двух свидетельств.
 *
 * Даже вывод independent_origins означает мнение оценщика на основании
 * доступных ему сведений, а не доказанную объективную независимость.
 */
export type InformationEvidenceRelationship =
    | "same_origin"
    | "shared_origin"
    | "independent_origins"
    | "unknown";

export type InformationEvidenceRelationshipAssessmentBasis =
    | "documented_provenance"
    | "source_disclosure"
    | "direct_investigation"
    | "inference"
    | "unknown";

export interface InformationEvidenceRelationshipAssessmentRecord {
    id: string;
    verificationId: string;
    claimId: string;
    evaluatorCharacterId: string;
    firstEvidenceProvenanceId: string;
    secondEvidenceProvenanceId: string;
    relationship: InformationEvidenceRelationship;
    assessmentBasis: InformationEvidenceRelationshipAssessmentBasis;
    assessedAtMinute: number;
    notes?: string;
}

export interface CreateInformationEvidenceRelationshipAssessmentRecordInput {
    id: string;
    evaluatorCharacterId: string;
    relationship: InformationEvidenceRelationship;
    assessmentBasis: InformationEvidenceRelationshipAssessmentBasis;
    assessedAtMinute: number;
    notes?: string;
}

const RELATIONSHIPS: readonly InformationEvidenceRelationship[] = [
    "same_origin",
    "shared_origin",
    "independent_origins",
    "unknown",
];

const ASSESSMENT_BASES: readonly InformationEvidenceRelationshipAssessmentBasis[] = [
    "documented_provenance",
    "source_disclosure",
    "direct_investigation",
    "inference",
    "unknown",
];

/**
 * Фиксирует мнение проверяющего о связи двух конкретных свидетельств.
 *
 * Оба свидетельства должны входить в указанную проверку и относиться к тому
 * же утверждению. Функция не выводит независимость автоматически, не обходит
 * граф происхождения и не меняет исходные записи.
 */
export function createInformationEvidenceRelationshipAssessmentRecord(
    verification: InformationVerification,
    firstEvidence: InformationProvenance,
    secondEvidence: InformationProvenance,
    input: CreateInformationEvidenceRelationshipAssessmentRecordInput,
): InformationEvidenceRelationshipAssessmentRecord {
    if (
        !verification ||
        typeof verification !== "object" ||
        typeof verification.id !== "string" ||
        !verification.id.trim() ||
        typeof verification.claimId !== "string" ||
        !verification.claimId.trim() ||
        typeof verification.verifierCharacterId !== "string" ||
        !verification.verifierCharacterId.trim() ||
        !Array.isArray(verification.evidenceProvenanceIds) ||
        !Number.isInteger(verification.verifiedAtMinute) ||
        verification.verifiedAtMinute < 0
    ) {
        throw new Error("Проверка содержит некорректные данные.");
    }
    const validateEvidence = (evidence: InformationProvenance, label: string): void => {
        if (
            !evidence ||
            typeof evidence !== "object" ||
            typeof evidence.id !== "string" ||
            !evidence.id.trim() ||
            typeof evidence.claimId !== "string" ||
            !evidence.claimId.trim() ||
            !Array.isArray(evidence.parentProvenanceIds) ||
            !Number.isInteger(evidence.createdAtMinute) ||
            evidence.createdAtMinute < 0
        ) {
            throw new Error(`${label}: происхождение свидетельства содержит некорректные данные.`);
        }
        if (evidence.claimId !== verification.claimId) {
            throw new Error(`${label}: свидетельство относится к другому утверждению.`);
        }
        if (evidence.createdAtMinute > verification.verifiedAtMinute) {
            throw new Error(`${label}: свидетельство создано после проверки.`);
        }
        if (!verification.evidenceProvenanceIds.includes(evidence.id)) {
            throw new Error(`${label}: свидетельство не входит в указанную проверку.`);
        }
    };
    validateEvidence(firstEvidence, "Первое свидетельство");
    validateEvidence(secondEvidence, "Второе свидетельство");
    if (firstEvidence.id === secondEvidence.id) {
        throw new Error("Для сравнения необходимы два разных свидетельства.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные оценки связи свидетельств.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У оценки связи свидетельств должен быть непустой ID.");
    }
    if (
        typeof input.evaluatorCharacterId !== "string" ||
        !input.evaluatorCharacterId.trim()
    ) {
        throw new Error("У оценки связи свидетельств должен быть ID оценщика.");
    }
    if (!RELATIONSHIPS.includes(input.relationship)) {
        throw new Error("Указан неизвестный тип связи свидетельств.");
    }
    if (!ASSESSMENT_BASES.includes(input.assessmentBasis)) {
        throw new Error("Указано неизвестное основание оценки связи свидетельств.");
    }
    if (!Number.isInteger(input.assessedAtMinute) || input.assessedAtMinute < verification.verifiedAtMinute) {
        throw new Error("Оценка связи свидетельств не может предшествовать завершению проверки.");
    }
    if (input.notes !== undefined && (typeof input.notes !== "string" || !input.notes.trim())) {
        throw new Error("Примечание должно быть непустой строкой.");
    }
    const id = input.id.trim();
    if ([verification.id, firstEvidence.id, secondEvidence.id].includes(id)) {
        throw new Error("ID оценки связи должен отличаться от ID связанных сущностей.");
    }

    return {
        id,
        verificationId: verification.id,
        claimId: verification.claimId,
        evaluatorCharacterId: input.evaluatorCharacterId.trim(),
        firstEvidenceProvenanceId: firstEvidence.id,
        secondEvidenceProvenanceId: secondEvidence.id,
        relationship: input.relationship,
        assessmentBasis: input.assessmentBasis,
        assessedAtMinute: input.assessedAtMinute,
        ...(input.notes === undefined ? {} : { notes: input.notes.trim() }),
    };
}
