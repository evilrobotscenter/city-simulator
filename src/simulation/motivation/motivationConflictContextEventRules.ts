import {
    createMotivationConflictContextFactor,
    type MotivationConflictContextFactor,
    type MotivationConflictContextFactorInput,
} from "./motivationConflictContext";

/** Общие данные правила реакции обстоятельств на игровое событие. */
interface MotivationConflictContextEventRuleBase {
    id: string;
    eventType: string;
    description: string;
}

/**
 * Правило может добавить обстоятельство, обновить уже действующее
 * или удалить его. Для add/update передаётся полный новый фактор.
 */
export type MotivationConflictContextEventRule =
    MotivationConflictContextEventRuleBase &
    (
        | {
              effect: "add";
              factor: MotivationConflictContextFactorInput;
          }
        | {
              effect: "update";
              factor: MotivationConflictContextFactorInput;
          }
        | {
              effect: "remove";
              factorId: string;
          }
    );

export interface MotivationConflictContextEventRuleSet {
    rules: ReadonlyArray<Readonly<MotivationConflictContextEventRule>>;
}

/** Проверяет и создаёт независимую копию правила события. */
export function createMotivationConflictContextEventRule(
    input: MotivationConflictContextEventRule,
): MotivationConflictContextEventRule {
    if (!input || typeof input !== "object") {
        throw new Error("Передано некорректное правило изменения обстоятельств.");
    }

    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У правила изменения обстоятельств должен быть ID.");
    }

    if (typeof input.eventType !== "string" || !input.eventType.trim()) {
        throw new Error("У правила должен быть указан тип игрового события.");
    }

    if (typeof input.description !== "string" || !input.description.trim()) {
        throw new Error("У правила должно быть описание.");
    }

    if (input.effect === "add" || input.effect === "update") {
        const factor: MotivationConflictContextFactor =
            createMotivationConflictContextFactor(input.factor);

        return {
            id: input.id.trim(),
            eventType: input.eventType.trim(),
            description: input.description.trim(),
            effect: input.effect,
            factor,
        };
    }

    if (input.effect === "remove") {
        if (typeof input.factorId !== "string" || !input.factorId.trim()) {
            throw new Error("Для удаления обстоятельства нужен ID фактора.");
        }

        return {
            id: input.id.trim(),
            eventType: input.eventType.trim(),
            description: input.description.trim(),
            effect: "remove",
            factorId: input.factorId.trim(),
        };
    }

    throw new Error("Указан неизвестный эффект правила изменения обстоятельств.");
}

/** Проверяет набор правил и гарантирует уникальность их ID. */
export function createMotivationConflictContextEventRuleSet(
    rules: readonly MotivationConflictContextEventRule[],
): MotivationConflictContextEventRuleSet {
    if (!Array.isArray(rules)) {
        throw new Error("Набор правил изменения обстоятельств должен быть массивом.");
    }

    const ids = new Set<string>();
    const validatedRules = rules.map((input) => {
        const rule = createMotivationConflictContextEventRule(input);

        if (ids.has(rule.id)) {
            throw new Error(`ID правила изменения обстоятельств "${rule.id}" повторяется.`);
        }

        ids.add(rule.id);
        return rule;
    });

    return { rules: validatedRules };
}

/** Возвращает правила для точного типа события в порядке регистрации. */
export function getMotivationConflictContextRulesForEvent(
    ruleSet: MotivationConflictContextEventRuleSet,
    eventType: string,
): ReadonlyArray<Readonly<MotivationConflictContextEventRule>> {
    if (!ruleSet || !Array.isArray(ruleSet.rules)) {
        throw new Error("Передан некорректный набор правил изменения обстоятельств.");
    }

    if (typeof eventType !== "string" || !eventType.trim()) {
        throw new Error("Для поиска правил нужно указать тип игрового события.");
    }

    return ruleSet.rules
        .filter((rule) => rule.eventType === eventType)
        .map((rule) => createMotivationConflictContextEventRule(rule));
}
