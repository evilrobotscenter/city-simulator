import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";
import {
    createIndividualMotivationsProfile,
    type IndividualMotivationSettings,
    type IndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    createMotivationEventRule,
    type MotivationEventRule,
} from "./motivationEventRules";

/** Результат применения одного правила к профилю персонажа. */
export interface ApplyMotivationEventRuleResult {
    /** Профиль после применения правила. */
    profile: IndividualMotivationsProfile;

    /** Настройки мотивации до применения правила. */
    previous: IndividualMotivationSettings;

    /** Настройки мотивации после применения правила. */
    current: IndividualMotivationSettings;

    /** Изменились ли настройки фактически. */
    changed: boolean;
}

/**
 * Применяет одно правило жизненного события к одной мотивации NPC.
 *
 * Важность изменяется на importanceDelta и ограничивается диапазоном 0–100.
 * activationEffect управляет enabled независимо от важности.
 * Исходный профиль не мутируется. История и автоматическая обработка событий
 * остаются ответственностью вызывающей системы.
 */
export function applyMotivationEventRule(
    profile: IndividualMotivationsProfile,
    rule: MotivationEventRule,
): ApplyMotivationEventRuleResult {
    if (
        !profile ||
        typeof profile.characterId !== "string" ||
        !profile.characterId.trim() ||
        !profile.motivations ||
        typeof profile.motivations !== "object"
    ) {
        throw new Error("Передан некорректный индивидуальный профиль мотиваций.");
    }

    // Повторная проверка также создаёт независимую копию и проверяет настройки.
    const validatedProfile = createIndividualMotivationsProfile(
        profile.characterId,
        profile.motivations,
    );

    for (const rawMotivationId of Object.keys(MOTIVATION_CATALOG)) {
        if (
            !Object.prototype.hasOwnProperty.call(
                profile.motivations,
                rawMotivationId,
            )
        ) {
            throw new Error(
                `В профиле отсутствуют настройки мотивации "${rawMotivationId}".`,
            );
        }
    }

    const validatedRule = createMotivationEventRule(rule);
    const motivationId: MotivationId = validatedRule.motivationId;
    const previous = {
        ...validatedProfile.motivations[motivationId],
    };

    const nextImportance = Math.max(
        0,
        Math.min(100, previous.importance + validatedRule.importanceDelta),
    );

    let nextEnabled = previous.enabled;
    if (validatedRule.activationEffect === "enable") {
        nextEnabled = true;
    } else if (validatedRule.activationEffect === "disable") {
        nextEnabled = false;
    }

    const current: IndividualMotivationSettings = {
        enabled: nextEnabled,
        importance: nextImportance,
    };

    const changed =
        current.enabled !== previous.enabled ||
        current.importance !== previous.importance;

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
            motivations: {
                ...validatedProfile.motivations,
                [motivationId]: { ...current },
            },
        },
        previous,
        current,
        changed: true,
    };
}
