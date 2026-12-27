import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";

/**
 * Числовая выраженность устойчивых психологических особенностей NPC.
 *
 * 0 означает, что особенность практически не проявляется;
 * 100 — что она выражена очень сильно.
 * Это не оценка важности особенности и не показатель её «хорошести».
 *
 * Все значения задаются явно: фабрика не заполняет пропуски нейтральными
 * числами и не генерирует особенности автоматически.
 */
export type PersonalityFeatureValues = Record<PersonalityFeatureId, number>;

export interface IndividualPersonalityFeatureProfile {
    characterId: string;
    features: PersonalityFeatureValues;
    createdAtMinute: number;
    lastUpdatedMinute: number;
}

export interface IndividualPersonalityFeatureProfileInput {
    characterId: string;
    features: PersonalityFeatureValues;
    createdAtMinute: number;
}

function validateMinute(value: number, field: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(
            `Поле "${field}" должно быть целым числом не меньше нуля.`,
        );
    }
}

function validateFeatures(
    features: PersonalityFeatureValues,
): PersonalityFeatureValues {
    if (!features || typeof features !== "object" || Array.isArray(features)) {
        throw new Error(
            "Психологические особенности должны быть объектом со значениями всех характеристик.",
        );
    }

    const knownFeatureIds = Object.keys(PERSONALITY_FEATURE_CATALOG);
    const suppliedFeatureIds = Object.keys(features);

    for (const featureId of knownFeatureIds) {
        if (!Object.prototype.hasOwnProperty.call(features, featureId)) {
            throw new Error(
                `В профиле отсутствует психологическая особенность "${featureId}".`,
            );
        }
    }

    for (const featureId of suppliedFeatureIds) {
        if (!Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureId)) {
            throw new Error(
                `В профиле указана неизвестная психологическая особенность "${featureId}".`,
            );
        }
    }

    const copy = {} as PersonalityFeatureValues;

    for (const rawFeatureId of knownFeatureIds) {
        const featureId = rawFeatureId as PersonalityFeatureId;
        const value = features[featureId];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Выраженность особенности "${featureId}" должна быть числом от 0 до 100.`,
            );
        }

        copy[featureId] = value;
    }

    return copy;
}

/** Создаёт полный индивидуальный профиль психологических особенностей. */
export function createIndividualPersonalityFeatureProfile(
    input: IndividualPersonalityFeatureProfileInput,
): IndividualPersonalityFeatureProfile {
    if (!input || typeof input !== "object") {
        throw new Error(
            "Для создания профиля психологических особенностей нужны входные данные.",
        );
    }

    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error(
            "Для профиля психологических особенностей нужен идентификатор персонажа.",
        );
    }

    validateMinute(input.createdAtMinute, "createdAtMinute");

    return {
        characterId: input.characterId.trim(),
        features: validateFeatures(input.features),
        createdAtMinute: input.createdAtMinute,
        lastUpdatedMinute: input.createdAtMinute,
    };
}

/** Возвращает выраженность одной психологической особенности. */
export function getPersonalityFeatureValue(
    profile: IndividualPersonalityFeatureProfile,
    featureId: PersonalityFeatureId,
): number {
    if (!Object.prototype.hasOwnProperty.call(profile.features, featureId)) {
        throw new Error(
            `В профиле отсутствует психологическая особенность: ${String(featureId)}`,
        );
    }

    return profile.features[featureId];
}
