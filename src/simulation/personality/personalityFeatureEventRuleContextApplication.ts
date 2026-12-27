import {
    evaluatePersonalityFeatureEventContext,
    type PersonalityFeatureEventContext,
} from "./personalityFeatureEventContext";
import {
    createPersonalityFeatureEventRule,
    type PersonalityFeatureEventRule,
} from "./personalityFeatureEventRules";

/**
 * Настройки реакции конкретного правила на субъективный контекст события.
 *
 * Настройки задаются отдельно для каждого правила, поэтому одна и та же
 * ситуация может по-разному влиять на разные психологические особенности.
 */
export type PersonalityFeatureEventValenceMode =
    | "any"
    | "positive"
    | "negative";

export interface PersonalityFeatureEventContextResponse {
    /** Ниже этого порога правило не действует: 0–99. */
    minimumSalience: number;
    /** Общая чувствительность правила: 0–2. Значение 1 не меняет силу. */
    sensitivity: number;
    /**
     * Если задано positive/negative, правило действует только при совпадении
     * с личной оценкой события. По умолчанию используется any.
     */
    valenceMode: PersonalityFeatureEventValenceMode;
}

export interface ApplyContextualPersonalityFeatureEventRuleInput {
    rule: PersonalityFeatureEventRule;
    context: PersonalityFeatureEventContext;
    response: PersonalityFeatureEventContextResponse;
}

export interface ContextualPersonalityFeatureEventRuleResult {
    eventId: string;
    characterId: string;
    ruleId: string;
    featureId: PersonalityFeatureEventRule["featureId"];
    /** Исходное изменение из каталога правил. */
    baseDelta: number;
    /** Коэффициент, полученный из контекста и настроек правила. */
    contextMultiplier: number;
    /** Итоговое изменение; может быть дробным или равным нулю. */
    adjustedDelta: number;
    /** Причина, по которой правило не сработало, если применимо. */
    skippedReason?: "belowMinimumSalience" | "valenceMismatch";
}

function validateResponse(
    response: PersonalityFeatureEventContextResponse,
): PersonalityFeatureEventContextResponse {
    if (!response || typeof response !== "object") {
        throw new Error("Не заданы настройки контекстной реакции правила.");
    }

    if (
        !Number.isFinite(response.minimumSalience) ||
        response.minimumSalience < 0 ||
        response.minimumSalience >= 100
    ) {
        throw new Error("Минимальная значимость должна быть числом от 0 до 99.");
    }

    if (
        !Number.isFinite(response.sensitivity) ||
        response.sensitivity < 0 ||
        response.sensitivity > 2
    ) {
        throw new Error("Чувствительность правила должна быть числом от 0 до 2.");
    }

    if (
        response.valenceMode !== "any" &&
        response.valenceMode !== "positive" &&
        response.valenceMode !== "negative"
    ) {
        throw new Error("Указан неизвестный режим эмоциональной валентности.");
    }

    return { ...response };
}

/**
 * Рассчитывает контекстную силу одного правила, но не изменяет профиль NPC.
 *
 * Важно: знак valueDelta никогда не выводится из валентности события.
 * Направление изменения задаёт само правило. Валентность может только
 * ограничить применение правила, если это явно указано в response.
 */
export function applyContextualPersonalityFeatureEventRule(
    input: ApplyContextualPersonalityFeatureEventRuleInput,
): ContextualPersonalityFeatureEventRuleResult {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные контекстного применения правила.");
    }

    const rule = createPersonalityFeatureEventRule(input.rule);
    const context = evaluatePersonalityFeatureEventContext(input.context);
    const response = validateResponse(input.response);

    if (context.eventId.trim() === "" || context.characterId.trim() === "") {
        throw new Error("Контекст правила должен содержать ID события и персонажа.");
    }

    const base = {
        eventId: context.eventId,
        characterId: context.characterId,
        ruleId: rule.id,
        featureId: rule.featureId,
        baseDelta: rule.valueDelta,
    };

    if (
        response.valenceMode === "positive" &&
        context.perceivedValence <= 0
    ) {
        return {
            ...base,
            contextMultiplier: 0,
            adjustedDelta: 0,
            skippedReason: "valenceMismatch",
        };
    }

    if (
        response.valenceMode === "negative" &&
        context.perceivedValence >= 0
    ) {
        return {
            ...base,
            contextMultiplier: 0,
            adjustedDelta: 0,
            skippedReason: "valenceMismatch",
        };
    }

    if (context.salienceScore <= response.minimumSalience) {
        return {
            ...base,
            contextMultiplier: 0,
            adjustedDelta: 0,
            skippedReason: "belowMinimumSalience",
        };
    }

    const availableSalience = 100 - response.minimumSalience;
    const normalizedSalience =
        (context.salienceScore - response.minimumSalience) / availableSalience;
    const contextMultiplier = normalizedSalience * response.sensitivity;
    const adjustedDelta = Math.round(
        rule.valueDelta * contextMultiplier * 100,
    ) / 100;

    return {
        ...base,
        contextMultiplier: Math.round(contextMultiplier * 10000) / 10000,
        adjustedDelta,
    };
}
