import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";
import {
    createIndividualPersonalityFeatureProfile,
    type IndividualPersonalityFeatureProfile,
} from "./individualPersonalityFeatureProfile";
import {
    createPersonalityFeatureEventRule,
    type PersonalityFeatureEventRule,
} from "./personalityFeatureEventRules";

/** Результат применения одного правила к профилю психологических особенностей. */
export interface ApplyPersonalityFeatureEventRuleResult {
    /** Профиль после применения правила. */
    profile: IndividualPersonalityFeatureProfile;

    /** Выраженность особенности до применения правила. */
    previous: number;

    /** Выраженность особенности после применения правила. */
    current: number;

    /** Изменилась ли выраженность фактически. */
    changed: boolean;
}

/**
 * Применяет одно правило жизненного события к одной психологической особенности.
 *
 * Значение ограничивается диапазоном 0–100. Исходный профиль не мутируется.
 * Время обновления меняется только при фактическом изменении значения.
 * Решение о значимости события и запись истории остаются ответственностью
 * вызывающей системы.
 */
export function applyPersonalityFeatureEventRule(
    profile: IndividualPersonalityFeatureProfile,
    rule: PersonalityFeatureEventRule,
    occurredAtMinute: number,
): ApplyPersonalityFeatureEventRuleResult {
    if (
        !profile ||
        typeof profile.characterId !== "string" ||
        !profile.characterId.trim() ||
        !profile.features ||
        typeof profile.features !== "object" ||
        Array.isArray(profile.features)
    ) {
        throw new Error("Передан некорректный индивидуальный профиль психологических особенностей.");
    }

    if (
        !Number.isInteger(profile.lastUpdatedMinute) ||
        profile.lastUpdatedMinute < profile.createdAtMinute
    ) {
        throw new Error("В профиле указано некорректное время последнего обновления.");
    }

    if (
        !Number.isInteger(occurredAtMinute) ||
        occurredAtMinute < profile.lastUpdatedMinute
    ) {
        throw new Error(
            "Время жизненного события должно быть целым числом и не предшествовать последнему обновлению профиля.",
        );
    }

    const validatedProfile = createIndividualPersonalityFeatureProfile({
        characterId: profile.characterId,
        features: profile.features,
        createdAtMinute: profile.createdAtMinute,
    });

    for (const rawFeatureId of Object.keys(PERSONALITY_FEATURE_CATALOG)) {
        if (!Object.prototype.hasOwnProperty.call(profile.features, rawFeatureId)) {
            throw new Error(
                `В профиле отсутствует психологическая особенность "${rawFeatureId}".`,
            );
        }
    }

    const validatedRule = createPersonalityFeatureEventRule(rule);
    const featureId: PersonalityFeatureId = validatedRule.featureId;
    const previous = validatedProfile.features[featureId];
    const current = Math.max(
        0,
        Math.min(100, previous + validatedRule.valueDelta),
    );
    const changed = current !== previous;

    if (!changed) {
        return {
            profile,
            previous,
            current,
            changed: false,
        };
    }

    return {
        profile: {
            ...validatedProfile,
            features: {
                ...validatedProfile.features,
                [featureId]: current,
            },
            lastUpdatedMinute: occurredAtMinute,
        },
        previous,
        current,
        changed: true,
    };
}
