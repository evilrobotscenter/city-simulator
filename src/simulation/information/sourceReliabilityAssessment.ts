/**
 * Индивидуальная оценка надёжности источника информации.
 *
 * Это мнение конкретного NPC об источнике, а не объективная характеристика
 * источника и не уверенность в отдельном утверждении. Разные NPC могут
 * оценивать один источник по-разному. Пересмотры создают новые записи.
 */
export type InformationSourceIdentityType =
    | "character"
    | "organization"
    | "publication"
    | "document"
    | "public_source"
    | "unknown";

export interface SourceReliabilityAssessment {
    id: string;
    sourceId: string;
    sourceType: InformationSourceIdentityType;
    evaluatorCharacterId: string;
    /** Насколько NPC считает источник надёжным: от 0 до 100. */
    perceivedReliability: number;
    assessedAtMinute: number;
    previousAssessmentId?: string;
    assessmentReason?: string;
}

export interface CreateSourceReliabilityAssessmentInput {
    id: string;
    sourceId: string;
    sourceType: InformationSourceIdentityType;
    evaluatorCharacterId: string;
    perceivedReliability: number;
    assessedAtMinute: number;
    assessmentReason?: string;
}

const SOURCE_IDENTITY_TYPES: readonly InformationSourceIdentityType[] = [
    "character",
    "organization",
    "publication",
    "document",
    "public_source",
    "unknown",
];

/**
 * Создаёт индивидуальную оценку источника или её новую версию.
 * Предыдущая запись должна относиться к тому же источнику и оценщику.
 */
export function createSourceReliabilityAssessment(
    input: CreateSourceReliabilityAssessmentInput,
    previousAssessment?: SourceReliabilityAssessment,
): SourceReliabilityAssessment {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные оценки надёжности источника.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У оценки источника должен быть непустой ID.");
    }
    if (typeof input.sourceId !== "string" || !input.sourceId.trim()) {
        throw new Error("У источника должен быть непустой ID.");
    }
    if (!SOURCE_IDENTITY_TYPES.includes(input.sourceType)) {
        throw new Error("Указан неизвестный тип источника.");
    }
    if (
        typeof input.evaluatorCharacterId !== "string" ||
        !input.evaluatorCharacterId.trim()
    ) {
        throw new Error("У оценки должен быть ID оценивающего персонажа.");
    }
    if (
        typeof input.perceivedReliability !== "number" ||
        !Number.isFinite(input.perceivedReliability) ||
        input.perceivedReliability < 0 ||
        input.perceivedReliability > 100
    ) {
        throw new Error("Оценка надёжности должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.assessedAtMinute) ||
        input.assessedAtMinute < 0
    ) {
        throw new Error("Время оценки должно быть целым числом не меньше нуля.");
    }
    if (
        input.assessmentReason !== undefined &&
        (typeof input.assessmentReason !== "string" ||
            !input.assessmentReason.trim())
    ) {
        throw new Error("Причина оценки должна быть непустой строкой.");
    }

    const id = input.id.trim();
    const sourceId = input.sourceId.trim();
    const evaluatorCharacterId = input.evaluatorCharacterId.trim();

    if (previousAssessment !== undefined) {
        if (!previousAssessment || typeof previousAssessment !== "object") {
            throw new Error("Предыдущая оценка источника имеет некорректный формат.");
        }
        if (
            previousAssessment.sourceId !== sourceId ||
            previousAssessment.sourceType !== input.sourceType ||
            previousAssessment.evaluatorCharacterId !== evaluatorCharacterId
        ) {
            throw new Error(
                "Пересмотр должен относиться к тому же источнику и оценивающему NPC.",
            );
        }
        if (
            typeof previousAssessment.id !== "string" ||
            !previousAssessment.id.trim() ||
            id === previousAssessment.id.trim()
        ) {
            throw new Error("Новая оценка источника должна иметь отдельный ID.");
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
        sourceId,
        sourceType: input.sourceType,
        evaluatorCharacterId,
        perceivedReliability: input.perceivedReliability,
        assessedAtMinute: input.assessedAtMinute,
        ...(previousAssessment === undefined
            ? {}
            : { previousAssessmentId: previousAssessment.id }),
        ...(input.assessmentReason === undefined
            ? {}
            : { assessmentReason: input.assessmentReason.trim() }),
    };
}
