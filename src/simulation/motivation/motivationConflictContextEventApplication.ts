import type { MotivationConflictContextFactor } from "./motivationConflictContext";
import {
    getMotivationConflictContextRulesForEvent,
    type MotivationConflictContextEventRule,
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
    previousFactor: MotivationConflictContextFactor | null;
    currentFactor: MotivationConflictContextFactor | null;
    ruleDescription: string;
}

export interface ApplyMotivationConflictContextEventResult {
    characterId: string;
    eventType: string;
    appliedRules: AppliedMotivationConflictContextEventRule[];
    factors: MotivationConflictContextFactor[];
}

export type MotivationConflictContextEventRuleAppliedHandler = (
    rule: Readonly<MotivationConflictContextEventRule>,
    previousFactor: MotivationConflictContextFactor | null,
    currentFactor: MotivationConflictContextFactor | null,
) => void;

/**
 * Применяет все правила указанного типа события к обстоятельствам персонажа.
 *
 * Обработчик onRuleApplied вызывается после успешного изменения фактора.
 * Ошибка любого правила прерывает обработку. Это не транзакция: если более
 * ранние правила уже изменили хранилище, эти изменения автоматически
 * не откатываются. Порядок применения совпадает с порядком регистрации.
 */
export function applyMotivationConflictContextEvent(
    characterId: string,
    eventType: string,
    ruleSet: MotivationConflictContextEventRuleSet,
    onRuleApplied?: MotivationConflictContextEventRuleAppliedHandler,
): ApplyMotivationConflictContextEventResult {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("Для применения события нужен корректный ID персонажа.");
    }

    if (typeof eventType !== "string" || !eventType.trim()) {
        throw new Error("Для применения события нужно указать его тип.");
    }

    if (onRuleApplied !== undefined && typeof onRuleApplied !== "function") {
        throw new Error("Обработчик применения правила должен быть функцией.");
    }

    const rules = getMotivationConflictContextRulesForEvent(ruleSet, eventType);
    const appliedRules: AppliedMotivationConflictContextEventRule[] = [];

    for (const rule of rules) {
        let previousFactor: MotivationConflictContextFactor | null = null;
        let currentFactor: MotivationConflictContextFactor | null = null;

        if (rule.effect === "add") {
            addCharacterMotivationConflictContextFactor(characterId, rule.factor);
            currentFactor = { ...rule.factor };
        } else if (rule.effect === "update") {
            previousFactor = getCharacterMotivationConflictContextFactors(characterId)
                .find((factor) => factor.id === rule.factor.id) ?? null;

            if (!previousFactor) {
                throw new Error(
                    `Контекстный фактор "${rule.factor.id}" не найден у персонажа "${characterId}".`,
                );
            }

            updateCharacterMotivationConflictContextFactor(
                characterId,
                rule.factor.id,
                rule.factor,
            );
            currentFactor = { ...rule.factor };
        } else {
            previousFactor = getCharacterMotivationConflictContextFactors(characterId)
                .find((factor) => factor.id === rule.factorId) ?? null;

            if (!previousFactor) {
                throw new Error(
                    `Контекстный фактор "${rule.factorId}" не найден у персонажа "${characterId}".`,
                );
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
        }

        const appliedRule: AppliedMotivationConflictContextEventRule = {
            ruleId: rule.id,
            effect: rule.effect,
            factorId: rule.effect === "remove" ? rule.factorId : rule.factor.id,
            previousFactor,
            currentFactor,
            ruleDescription: rule.description,
        };

        appliedRules.push(appliedRule);
        onRuleApplied?.(
            rule,
            previousFactor ? { ...previousFactor } : null,
            currentFactor ? { ...currentFactor } : null,
        );
    }

    return {
        characterId,
        eventType,
        appliedRules,
        factors: getCharacterMotivationConflictContextFactors(characterId),
    };
}
