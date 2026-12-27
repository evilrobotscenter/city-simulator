import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";
import {
    createIndividualPersonalityFeatureProfile,
    type IndividualPersonalityFeatureProfile,
} from "./individualPersonalityFeatureProfile";
import {
    createPersonalityFeatureChangeRecord,
    type PersonalityFeatureChangeRecord,
} from "./personalityFeatureHistory";

export interface ChangeIndividualPersonalityFeatureInput {
    recordId: string;
    featureId: PersonalityFeatureId;
    value: number;
    reason: string;
    occurredAtMinute: number;
}

export interface ChangeIndividualPersonalityFeatureResult {
    profile: IndividualPersonalityFeatureProfile;
    record: PersonalityFeatureChangeRecord;
}

/**
 * Изменяет одну особенность и создаёт запись истории.
 * Исходный профиль не мутируется; ID и причина задаются вызывающей системой.
 */
export function changeIndividualPersonalityFeature(
    profile: IndividualPersonalityFeatureProfile,
    input: ChangeIndividualPersonalityFeatureInput,
): ChangeIndividualPersonalityFeatureResult {
    if (!profile || typeof profile.characterId !== "string" || !profile.features) {
        throw new Error("Передан некорректный профиль психологических особенностей.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Не переданы данные изменения психологической особенности.");
    }
    if (
        !Number.isInteger(profile.lastUpdatedMinute) ||
        profile.lastUpdatedMinute < profile.createdAtMinute
    ) {
        throw new Error("В профиле указано некорректное время последнего обновления.");
    }
    if (
        !Number.isInteger(input.occurredAtMinute) ||
        input.occurredAtMinute < profile.lastUpdatedMinute
    ) {
        throw new Error("Время изменения не должно предшествовать последнему обновлению профиля.");
    }
    if (
        typeof input.featureId !== "string" ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, input.featureId)
    ) {
        throw new Error(`Неизвестная психологическая особенность: "${input.featureId}".`);
    }

    const validatedProfile = createIndividualPersonalityFeatureProfile({
        characterId: profile.characterId,
        features: profile.features,
        createdAtMinute: profile.createdAtMinute,
    });
    const previous = validatedProfile.features[input.featureId];
    const record = createPersonalityFeatureChangeRecord({
        id: input.recordId,
        characterId: validatedProfile.characterId,
        featureId: input.featureId,
        previous,
        current: input.value,
        reason: input.reason,
        occurredAtMinute: input.occurredAtMinute,
    });

    return {
        profile: {
            ...validatedProfile,
            features: {
                ...validatedProfile.features,
                [input.featureId]: record.current,
            },
            lastUpdatedMinute: input.occurredAtMinute,
        },
        record,
    };
}
