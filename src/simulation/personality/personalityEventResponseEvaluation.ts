import {
    createIndividualPersonalityEventResponseProfile,
    type IndividualPersonalityEventResponseProfile,
} from "./individualPersonalityEventResponseProfile";
import type {
    PersonalityEventResponseParameterId,
} from "./personalityEventResponseCatalog";
import {
    createPersonalityFeatureEventContext,
    evaluatePersonalityFeatureEventContext,
    type PersonalityFeatureEventContext,
} from "./personalityFeatureEventContext";

/** Подробности влияния одного параметра профиля на оценку события. */
export interface PersonalityEventResponseFactor {
    parameterId: PersonalityEventResponseParameterId;
    profileValue: number;
    contextValue: number;
    multiplier: number;
}

/** Результат индивидуальной оценки реакции NPC на одно событие. */
export interface PersonalityEventResponseEvaluation {
    characterId: string;
    eventId: string;
    perceivedValence: number;
    baseSalienceScore: number;
    emotionalImpactScore: number;
    emotionalSensitivityMultiplier: number;
    contextualSensitivityMultiplier: number;
    negativePersistenceMultiplier: number;
    emotionalRecoveryMultiplier: number;
    /** null для нейтральных и позитивных событий. */
    lastingNegativeImpactScore: number | null;
    factors: PersonalityEventResponseFactor[];
}

export interface PersonalityEventResponseEvaluationInput {
    profile: IndividualPersonalityEventResponseProfile;
    context: PersonalityFeatureEventContext;
}

function roundScore(value: number): number {
    return Math.round(value * 100) / 100;
}

function clampScore(value: number): number {
    return roundScore(Math.min(100, Math.max(0, value)));
}

/**
 * Превращает значение параметра и выраженность соответствующего контекста
 * в коэффициент. Значение 50 нейтрально; диапазон коэффициента — 0.5–1.5.
 * Если соответствующий контекст отсутствует (0), параметр не влияет.
 */
function calculateSensitivityMultiplier(
    profileValue: number,
    contextValue: number,
): number {
    return 1 + ((profileValue - 50) / 100) * (contextValue / 100);
}

/**
 * Оценивает индивидуальную силу и устойчивость реакции на событие.
 *
 * Функция чистая: не изменяет профиль, контекст, историю событий или
 * психологические особенности персонажа.
 */
export function evaluatePersonalityEventResponse(
    input: PersonalityEventResponseEvaluationInput,
): PersonalityEventResponseEvaluation {
    if (!input || typeof input !== "object") {
        throw new Error("Для оценки реакции на событие нужны профиль и контекст.");
    }

    if (!input.profile || typeof input.profile !== "object") {
        throw new Error("Для оценки реакции нужен корректный индивидуальный профиль.");
    }

    const sourceProfile = input.profile;
    const profile = createIndividualPersonalityEventResponseProfile({
        characterId: sourceProfile.characterId,
        parameters: sourceProfile.parameters,
        createdAtMinute: sourceProfile.createdAtMinute,
    });
    const context = createPersonalityFeatureEventContext(input.context);

    if (profile.characterId !== context.characterId) {
        throw new Error("Профиль реакции и контекст события должны принадлежать одному персонажу.");
    }

    if (
        !Number.isInteger(input.profile.lastUpdatedMinute) ||
        input.profile.lastUpdatedMinute < profile.createdAtMinute
    ) {
        throw new Error("Поле lastUpdatedMinute должно быть целым числом не меньше createdAtMinute.");
    }

    const evaluatedContext = evaluatePersonalityFeatureEventContext(context);
    const parameters = profile.parameters;

    const emotionalSensitivityMultiplier = calculateSensitivityMultiplier(
        parameters.eventEmotionalSensitivity,
        100,
    );

    const factors: PersonalityEventResponseFactor[] = [
        {
            parameterId: "eventEmotionalSensitivity",
            profileValue: parameters.eventEmotionalSensitivity,
            contextValue: 100,
            multiplier: roundScore(emotionalSensitivityMultiplier),
        },
        {
            parameterId: "unexpectedEventSensitivity",
            profileValue: parameters.unexpectedEventSensitivity,
            contextValue: context.unexpectedness,
            multiplier: roundScore(calculateSensitivityMultiplier(
                parameters.unexpectedEventSensitivity,
                context.unexpectedness,
            )),
        },
        ...(context.relationshipSignificance === undefined
            ? []
            : [{
                parameterId: "relationshipEventSensitivity" as const,
                profileValue: parameters.relationshipEventSensitivity,
                contextValue: context.relationshipSignificance,
                multiplier: roundScore(calculateSensitivityMultiplier(
                    parameters.relationshipEventSensitivity,
                    context.relationshipSignificance,
                )),
            }]),
        {
            parameterId: "pastExperienceResonance",
            profileValue: parameters.pastExperienceResonance,
            contextValue: context.experienceResonance,
            multiplier: roundScore(calculateSensitivityMultiplier(
                parameters.pastExperienceResonance,
                context.experienceResonance,
            )),
        },
    ];

    const contextualFactors = factors.filter(
        (factor) => factor.parameterId !== "eventEmotionalSensitivity",
    );
    const contextualSensitivityMultiplier = contextualFactors.length === 0
        ? 1
        : contextualFactors.reduce(
            (total, factor) => total + factor.multiplier,
            0,
        ) / contextualFactors.length;

    const emotionalImpactScore = clampScore(
        evaluatedContext.salienceScore *
        emotionalSensitivityMultiplier *
        contextualSensitivityMultiplier,
    );

    const negativePersistenceMultiplier = roundScore(
        1 + (parameters.negativeExperiencePersistence - 50) / 100,
    );
    const emotionalRecoveryMultiplier = roundScore(
        1 - (parameters.emotionalRecoveryCapacity - 50) / 100,
    );

    const lastingNegativeImpactScore = context.perceivedValence < 0
        ? clampScore(
            emotionalImpactScore *
            negativePersistenceMultiplier *
            emotionalRecoveryMultiplier,
        )
        : null;

    return {
        characterId: profile.characterId,
        eventId: context.eventId,
        perceivedValence: context.perceivedValence,
        baseSalienceScore: evaluatedContext.salienceScore,
        emotionalImpactScore,
        emotionalSensitivityMultiplier: roundScore(emotionalSensitivityMultiplier),
        contextualSensitivityMultiplier: roundScore(contextualSensitivityMultiplier),
        negativePersistenceMultiplier,
        emotionalRecoveryMultiplier,
        lastingNegativeImpactScore,
        factors,
    };
}
