import type { InformationAssessment } from "./informationAssessment";
import type { InformationVerification } from "./informationVerification";
import type { InformationVerificationAwarenessRecord } from "./informationVerificationAwarenessRecord";

/**
 * Связь между пересмотром уверенности NPC и результатом проверки,
 * о котором этот NPC был осведомлён.
 *
 * Запись означает, что сведения о проверке были учтены при формировании
 * новой оценки. Она не утверждает, что результат проверки автоматически
 * определил величину или направление изменения уверенности.
 */
export interface InformationAssessmentRevisionInputRecord {
    id: string;
    claimId: string;
    characterId: string;
    previousAssessmentId: string;
    assessmentId: string;
    verificationAwarenessRecordId: string;
    verificationId: string;
    consideredAtMinute: number;
}

export interface CreateInformationAssessmentRevisionInputRecordInput {
    id: string;
}

/**
 * Фиксирует, что NPC учёл известный ему результат проверки при пересмотре
 * собственной оценки того же утверждения.
 *
 * Уверенность задаётся отдельно через InformationAssessment. Функция
 * не рассчитывает её, не меняет предыдущую оценку и не изменяет проверку.
 */
export function createInformationAssessmentRevisionInputRecord(
    previousAssessment: InformationAssessment,
    assessment: InformationAssessment,
    awareness: InformationVerificationAwarenessRecord,
    verification: InformationVerification,
    input: CreateInformationAssessmentRevisionInputRecordInput,
): InformationAssessmentRevisionInputRecord {
    if (
        !previousAssessment ||
        typeof previousAssessment !== "object" ||
        typeof previousAssessment.id !== "string" ||
        !previousAssessment.id.trim() ||
        typeof previousAssessment.claimId !== "string" ||
        !previousAssessment.claimId.trim() ||
        typeof previousAssessment.characterId !== "string" ||
        !previousAssessment.characterId.trim() ||
        typeof previousAssessment.confidence !== "number" ||
        !Number.isFinite(previousAssessment.confidence) ||
        previousAssessment.confidence < 0 ||
        previousAssessment.confidence > 100 ||
        !Number.isInteger(previousAssessment.assessedAtMinute) ||
        previousAssessment.assessedAtMinute < 0
    ) {
        throw new Error("Предыдущая оценка содержит некорректные данные.");
    }
    if (
        !assessment ||
        typeof assessment !== "object" ||
        typeof assessment.id !== "string" ||
        !assessment.id.trim() ||
        typeof assessment.claimId !== "string" ||
        !assessment.claimId.trim() ||
        typeof assessment.characterId !== "string" ||
        !assessment.characterId.trim() ||
        typeof assessment.confidence !== "number" ||
        !Number.isFinite(assessment.confidence) ||
        assessment.confidence < 0 ||
        assessment.confidence > 100 ||
        !Number.isInteger(assessment.assessedAtMinute) ||
        assessment.assessedAtMinute < 0
    ) {
        throw new Error("Новая оценка содержит некорректные данные.");
    }
    if (
        assessment.claimId !== previousAssessment.claimId ||
        assessment.characterId !== previousAssessment.characterId ||
        assessment.previousAssessmentId !== previousAssessment.id
    ) {
        throw new Error("Новая оценка должна продолжать историю того же NPC и утверждения.");
    }
    if (
        assessment.id === previousAssessment.id ||
        assessment.assessedAtMinute < previousAssessment.assessedAtMinute
    ) {
        throw new Error("Новая оценка должна иметь отдельный ID и не предшествовать предыдущей.");
    }
    if (
        !awareness ||
        typeof awareness !== "object" ||
        typeof awareness.id !== "string" ||
        !awareness.id.trim() ||
        typeof awareness.verificationId !== "string" ||
        !awareness.verificationId.trim() ||
        typeof awareness.claimId !== "string" ||
        !awareness.claimId.trim() ||
        typeof awareness.characterId !== "string" ||
        !awareness.characterId.trim() ||
        !Number.isInteger(awareness.acquiredAtMinute) ||
        awareness.acquiredAtMinute < 0
    ) {
        throw new Error("Запись осведомлённости о проверке содержит некорректные данные.");
    }
    if (
        awareness.claimId !== assessment.claimId ||
        awareness.characterId !== assessment.characterId
    ) {
        throw new Error("Пересмотр может учитывать только результат, известный этому NPC по тому же утверждению.");
    }
    if (awareness.acquiredAtMinute > assessment.assessedAtMinute) {
        throw new Error("NPC не может учитывать результат проверки до получения сведений о нём.");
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
        verification.id !== awareness.verificationId ||
        verification.claimId !== awareness.claimId ||
        verification.verifiedAtMinute > awareness.acquiredAtMinute
    ) {
        throw new Error("Запись осведомлённости не соответствует переданному результату проверки.");
    }
    if (!input || typeof input !== "object" || typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи влияния на пересмотр должен быть непустой ID.");
    }

    const id = input.id.trim();
    if (
        id === assessment.id ||
        id === previousAssessment.id ||
        id === awareness.id ||
        id === verification.id
    ) {
        throw new Error("ID записи пересмотра должен отличаться от ID связанных сущностей.");
    }

    return {
        id,
        claimId: assessment.claimId,
        characterId: assessment.characterId,
        previousAssessmentId: previousAssessment.id,
        assessmentId: assessment.id,
        verificationAwarenessRecordId: awareness.id,
        verificationId: verification.id,
        consideredAtMinute: assessment.assessedAtMinute,
    };
}
