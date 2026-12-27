import {
    LIFE_EVENT_CATALOG,
    type LifeEventType,
} from "../events/lifeEventCatalog";
import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";

/**
 * Правило описывает возможное изменение одной психологической особенности
 * после конкретного типа жизненного события.
 *
 * Само наличие правила не означает, что оно автоматически применяется
 * ко всем участникам события: вызывающая система должна определить,
 * что событие действительно значимо для конкретного персонажа.
 */
export interface PersonalityFeatureEventRule {
    id: string;
    eventType: LifeEventType;
    featureId: PersonalityFeatureId;
    /** Изменение выраженности особенности: от -100 до 100. */
    valueDelta: number;
    description: string;
}

export interface PersonalityFeatureEventRuleSet {
    rules: ReadonlyArray<Readonly<PersonalityFeatureEventRule>>;
}

export function createPersonalityFeatureEventRule(
    input: PersonalityFeatureEventRule,
): PersonalityFeatureEventRule {
    if (!input || typeof input !== "object") {
        throw new Error("Передано некорректное правило изменения психологической особенности.");
    }

    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У правила изменения психологической особенности должен быть ID.");
    }

    if (
        typeof input.eventType !== "string" ||
        !Object.prototype.hasOwnProperty.call(LIFE_EVENT_CATALOG, input.eventType)
    ) {
        throw new Error("В правиле указан неизвестный тип жизненного события: " + input.eventType + ".");
    }

    if (
        typeof input.featureId !== "string" ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, input.featureId)
    ) {
        throw new Error("В правиле указана неизвестная психологическая особенность: " + input.featureId + ".");
    }

    if (
        typeof input.valueDelta !== "number" ||
        !Number.isFinite(input.valueDelta) ||
        input.valueDelta < -100 ||
        input.valueDelta > 100
    ) {
        throw new Error("Изменение выраженности особенности должно быть числом от -100 до 100.");
    }

    if (typeof input.description !== "string" || !input.description.trim()) {
        throw new Error("У правила изменения психологической особенности должно быть описание.");
    }

    return {
        ...input,
        id: input.id.trim(),
        description: input.description.trim(),
    };
}

/** Проверяет набор правил и гарантирует уникальность их ID. */
export function createPersonalityFeatureEventRuleSet(
    rules: readonly PersonalityFeatureEventRule[],
): PersonalityFeatureEventRuleSet {
    if (!Array.isArray(rules)) {
        throw new Error("Набор правил изменения психологических особенностей должен быть массивом.");
    }

    const ids = new Set<string>();
    const validatedRules = rules.map((rule) => {
        const validatedRule = createPersonalityFeatureEventRule(rule);

        if (ids.has(validatedRule.id)) {
            throw new Error("ID правила изменения психологической особенности повторяется: " + validatedRule.id + ".");
        }

        ids.add(validatedRule.id);
        return validatedRule;
    });

    return { rules: validatedRules };
}

/** Возвращает все правила для точного типа жизненного события. */
export function getPersonalityFeatureEventRules(
    ruleSet: PersonalityFeatureEventRuleSet,
    eventType: LifeEventType,
): PersonalityFeatureEventRule[] {
    if (!ruleSet || !Array.isArray(ruleSet.rules)) {
        throw new Error("Передан некорректный набор правил изменения психологических особенностей.");
    }

    if (
        typeof eventType !== "string" ||
        !Object.prototype.hasOwnProperty.call(LIFE_EVENT_CATALOG, eventType)
    ) {
        throw new Error("Для поиска правил указан неизвестный тип жизненного события.");
    }

    return ruleSet.rules
        .filter((rule) => rule.eventType === eventType)
        .map((rule) => ({ ...rule }));
}
