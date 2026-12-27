/**
 * Индивидуальное восприятие конкретного жизненного события.
 *
 * Контекст описывает не объективную тяжесть события, а то, насколько
 * значимым и эмоционально насыщенным оно оказалось для конкретного NPC.
 * Он не меняет профиль личности и сам по себе не запускает правила.
 */

export interface PersonalityFeatureEventContext {
    eventId: string;
    characterId: string;

    /** Насколько событие затронуло личную жизнь персонажа: 0–100. */
    personalImpact: number;

    /** Насколько сильные эмоции вызвало событие: 0–100. */
    emotionalIntensity: number;

    /** Насколько событие оказалось неожиданным: 0–100. */
    unexpectedness: number;

    /**
     * Насколько событие связано с прежним личным опытом персонажа: 0–100.
     * Высокое значение означает, что прошлый опыт делает событие особенно
     * значимым, но не определяет автоматически характер реакции.
     */
    experienceResonance: number;

    /**
     * Значимость отношений с другим участником события: 0–100.
     * Поле необязательно для событий, где важность отношений неприменима.
     */
    relationshipSignificance?: number;

    /**
     * Личное восприятие результата:
     * -100 — крайне негативное, 0 — нейтральное/смешанное, 100 — крайне позитивное.
     * Знак не влияет на общую силу воздействия события.
     */
    perceivedValence: number;
}

export interface PersonalityFeatureEventContextInput
    extends PersonalityFeatureEventContext {}

export interface EvaluatedPersonalityFeatureEventContext {
    eventId: string;
    characterId: string;
    /** Общая субъективная значимость события: 0–100. */
    salienceScore: number;
    /** Личное восприятие результата, отдельно от силы воздействия. */
    perceivedValence: number;
}

function validateScore(value: number, fieldName: string): void {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
    ) {
        throw new Error(`Поле "${fieldName}" должно быть числом от 0 до 100.`);
    }
}

/** Проверяет и копирует контекст восприятия события одним персонажем. */
export function createPersonalityFeatureEventContext(
    input: PersonalityFeatureEventContextInput,
): PersonalityFeatureEventContext {
    if (!input || typeof input !== "object") {
        throw new Error("Передан некорректный контекст психологического восприятия события.");
    }

    if (typeof input.eventId !== "string" || !input.eventId.trim()) {
        throw new Error("У контекста события должен быть непустой ID события.");
    }

    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error("У контекста события должен быть непустой ID персонажа.");
    }

    validateScore(input.personalImpact, "personalImpact");
    validateScore(input.emotionalIntensity, "emotionalIntensity");
    validateScore(input.unexpectedness, "unexpectedness");
    validateScore(input.experienceResonance, "experienceResonance");

    if (input.relationshipSignificance !== undefined) {
        validateScore(input.relationshipSignificance, "relationshipSignificance");
    }

    if (
        typeof input.perceivedValence !== "number" ||
        !Number.isFinite(input.perceivedValence) ||
        input.perceivedValence < -100 ||
        input.perceivedValence > 100
    ) {
        throw new Error('Поле "perceivedValence" должно быть числом от -100 до 100.');
    }

    return {
        eventId: input.eventId.trim(),
        characterId: input.characterId.trim(),
        personalImpact: input.personalImpact,
        emotionalIntensity: input.emotionalIntensity,
        unexpectedness: input.unexpectedness,
        experienceResonance: input.experienceResonance,
        ...(input.relationshipSignificance === undefined
            ? {}
            : { relationshipSignificance: input.relationshipSignificance }),
        perceivedValence: input.perceivedValence,
    };
}

/**
 * Оценивает субъективную значимость события.
 *
 * Это непрерывная оценка, а не автоматический порог применения правил.
 * При отсутствии relationshipSignificance его вес пропорционально
 * распределяется между остальными компонентами. Позитивность или
 * негативность события не повышает и не понижает salienceScore.
 */
export function evaluatePersonalityFeatureEventContext(
    context: PersonalityFeatureEventContext,
): EvaluatedPersonalityFeatureEventContext {
    const validated = createPersonalityFeatureEventContext(context);

    const weightedFactors = [
        { value: validated.personalImpact, weight: 0.35 },
        { value: validated.emotionalIntensity, weight: 0.25 },
        { value: validated.unexpectedness, weight: 0.15 },
        { value: validated.experienceResonance, weight: 0.15 },
        ...(validated.relationshipSignificance === undefined
            ? []
            : [{ value: validated.relationshipSignificance, weight: 0.10 }]),
    ];

    const totalWeight = weightedFactors.reduce(
        (total, factor) => total + factor.weight,
        0,
    );
    const weightedScore = weightedFactors.reduce(
        (total, factor) => total + factor.value * factor.weight,
        0,
    );

    return {
        eventId: validated.eventId,
        characterId: validated.characterId,
        salienceScore: Math.round(weightedScore / totalWeight * 100) / 100,
        perceivedValence: validated.perceivedValence,
    };
}
