/**
 * Индивидуальная оценка NPC относительно информационного утверждения.
 *
 * Оценка отражает уверенность конкретного персонажа, а не объективную
 * истинность утверждения. Каждое изменение создаёт новую запись;
 * предыдущие оценки остаются неизменными и образуют историю пересмотра.
 */
export interface InformationAssessment {
    id: string;
    claimId: string;
    characterId: string;
    /** Уверенность NPC в утверждении: от 0 (не верит) до 100 (полностью уверен). */
    confidence: number;
    assessedAtMinute: number;
    /** ID предыдущей оценки того же NPC по тому же утверждению. */
    previousAssessmentId?: string;
    /** Причина пересмотра, если она известна. */
    revisionReason?: string;
}

export interface CreateInformationAssessmentInput {
    id: string;
    claimId: string;
    characterId: string;
    confidence: number;
    assessedAtMinute: number;
    revisionReason?: string;
}

/**
 * Создаёт новую оценку или очередную версию оценки.
 * Передача previousAssessment связывает версии, не изменяя предыдущую запись.
 */
export function createInformationAssessment(
    input: CreateInformationAssessmentInput,
    previousAssessment?: InformationAssessment,
): InformationAssessment {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные оценки информации.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У оценки информации должен быть непустой ID.");
    }
    if (typeof input.claimId !== "string" || !input.claimId.trim()) {
        throw new Error("У оценки информации должен быть ID утверждения.");
    }
    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error("У оценки информации должен быть ID персонажа.");
    }
    if (
        typeof input.confidence !== "number" ||
        !Number.isFinite(input.confidence) ||
        input.confidence < 0 ||
        input.confidence > 100
    ) {
        throw new Error("Уверенность NPC должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.assessedAtMinute) ||
        input.assessedAtMinute < 0
    ) {
        throw new Error("Время оценки должно быть целым числом не меньше нуля.");
    }
    if (
        input.revisionReason !== undefined &&
        (typeof input.revisionReason !== "string" || !input.revisionReason.trim())
    ) {
        throw new Error("Причина пересмотра должна быть непустой строкой.");
    }

    const id = input.id.trim();
    const claimId = input.claimId.trim();
    const characterId = input.characterId.trim();

    if (previousAssessment !== undefined) {
        if (!previousAssessment || typeof previousAssessment !== "object") {
            throw new Error("Предыдущая оценка имеет некорректный формат.");
        }
        if (
            previousAssessment.claimId !== claimId ||
            previousAssessment.characterId !== characterId
        ) {
            throw new Error("Пересмотр должен относиться к тому же NPC и утверждению.");
        }
        if (
            typeof previousAssessment.id !== "string" ||
            !previousAssessment.id.trim() ||
            id === previousAssessment.id.trim()
        ) {
            throw new Error("Новая оценка должна иметь отдельный ID.");
        }
        if (
            !Number.isInteger(previousAssessment.assessedAtMinute) ||
            input.assessedAtMinute < previousAssessment.assessedAtMinute
        ) {
            throw new Error("Время пересмотра не может быть раньше предыдущей оценки.");
        }
    }

    return {
        id,
        claimId,
        characterId,
        confidence: input.confidence,
        assessedAtMinute: input.assessedAtMinute,
        ...(previousAssessment === undefined
            ? {}
            : { previousAssessmentId: previousAssessment.id }),
        ...(input.revisionReason === undefined
            ? {}
            : { revisionReason: input.revisionReason.trim() }),
    };
}
