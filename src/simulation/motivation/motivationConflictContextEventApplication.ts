import type { MotivationConflictContextFactor } from "./motivationConflictContext";
import {
    getMotivationConflictContextRulesForEvent,
    type MotivationConflictContextEventRuleSet,
} from "./motivationConflictContextEventRules";
import {
    addCharacterMotivationConflictContextFactor,
    getCharacterMotivationConflictContextFactors,
    removeCharacterMotivationConflictContextFactor,
    updateCharacterMotivationConflictContextFactor,
} from "./motivationConflictContextStore";

export interface AppliedMotivationConflictContextEventRule {
    ruleId: string;
    effect: "add" | "update" | "remove";
    factorId: string;
}

export interface ApplyMotivationConflictContextEventResult {
    characterId: string;
    eventType: string;
    appliedRules: AppliedMotivationConflictContextEventRule[];
    factors: MotivationConflictContextFactor[];
}

/**
 * Применяет все правила указанного типа события к обстоятельствам персонажа.
 *
 * Ошибка любого правила прерывает обработку. Это не транзакция: если более
 * ранние правила уже изменили хранилище, эти изменения автоматически
 * не откатываются. Порядок применения совпадает с порядком регистрации.
 */
export function applyMotivationConflictContextEvent(
    characterId: string,
    eventType: string,
    ruleSet: MotivationConflictContextEventRuleSet,
): ApplyMotivationConflictContextEventResult {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("Для применения события нужен корректный ID персонажа.");
    }

    if (typeof eventType !== "string" || !eventType.trim()) {
        throw new Error("Для применения события нужно указать его тип.");
    }

    const rules = getMotivationConflictContextRulesForEvent(ruleSet, eventType);
    const appliedRules: AppliedMotivationConflictContextEventRule[] = [];

    for (const rule of rules) {
        if (rule.effect === "add") {
            addCharacterMotivationConflictContextFactor(characterId, rule.factor);
            appliedRules.push({
                ruleId: rule.id,
                effect: "add",
                factorId: rule.factor.id,
            });
            continue;
        }

        if (rule.effect === "update") {
            updateCharacterMotivationConflictContextFactor(
                characterId,
                rule.factor.id,
                rule.factor,
            );
            appliedRules.push({
                ruleId: rule.id,
                effect: "update",
                factorId: rule.factor.id,
            });
            continue;
        }

        const removed = removeCharacterMotivationConflictContextFactor(
            characterId,
            rule.factorId,
        );

        if (!removed) {
            throw new Error(
                `Контекстный фактор "${rule.factorId}" не найден у персонажа "${characterId}".`,
            );
        }

        appliedRules.push({
            ruleId: rule.id,
            effect: "remove",
            factorId: rule.factorId,
        });
    }

    return {
        characterId,
        eventType,
        appliedRules,
        factors: getCharacterMotivationConflictContextFactors(characterId),
    };
}
