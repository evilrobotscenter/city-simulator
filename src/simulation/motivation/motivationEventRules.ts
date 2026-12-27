import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";

/**
 * Как правило жизненного события должно изменить признак активности
 * мотивации. Изменение важности рассчитывается отдельно через delta.
 */
export type MotivationActivationEffect =
    | "preserve"
    | "enable"
    | "disable";

/**
 * Правило описывает влияние одного типа события на одну мотивацию.
 *
 * Правила являются данными конфигурации. Этот модуль не применяет их
 * к профилям NPC и не запускает обработку жизненных событий.
 */
export interface MotivationEventRule {
    id: string;
    eventType: string;
    motivationId: MotivationId;

    /** Изменение важности: отрицательное или положительное число от -100 до 100. */
    importanceDelta: number;

    /** Нужно ли сохранить, включить или выключить мотивацию. */
    activationEffect: MotivationActivationEffect;

    /** Пояснение назначения правила. */
    description: string;
}

/** Набор правил, готовый для поиска по типу события. */
export interface MotivationEventRuleSet {
    rules: ReadonlyArray<Readonly<MotivationEventRule>>;
}

/** Проверяет и создаёт одно правило влияния события на мотивацию. */
export function createMotivationEventRule(
    input: MotivationEventRule,
): MotivationEventRule {
    if (!input || typeof input !== "object") {
        throw new Error("Передано некорректное правило влияния события.");
    }

    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У правила влияния события должен быть ID.");
    }

    if (typeof input.eventType !== "string" || !input.eventType.trim()) {
        throw new Error("У правила должен быть указан тип события.");
    }

    if (
        typeof input.motivationId !== "string" ||
        !Object.prototype.hasOwnProperty.call(
            MOTIVATION_CATALOG,
            input.motivationId,
        )
    ) {
        throw new Error(`Неизвестная мотивация в правиле: "${input.motivationId}".`);
    }

    if (
        typeof input.importanceDelta !== "number" ||
        !Number.isFinite(input.importanceDelta) ||
        input.importanceDelta < -100 ||
        input.importanceDelta > 100
    ) {
        throw new Error("Изменение важности должно быть числом от -100 до 100.");
    }

    if (
        input.activationEffect !== "preserve" &&
        input.activationEffect !== "enable" &&
        input.activationEffect !== "disable"
    ) {
        throw new Error("Указан неизвестный эффект активности мотивации.");
    }

    if (
        typeof input.description !== "string" ||
        !input.description.trim()
    ) {
        throw new Error("У правила должно быть описание.");
    }

    return { ...input };
}

/**
 * Проверяет набор правил и гарантирует уникальность их ID внутри набора.
 * Порядок правил сохраняется.
 */
export function createMotivationEventRuleSet(
    rules: readonly MotivationEventRule[],
): MotivationEventRuleSet {
    if (!Array.isArray(rules)) {
        throw new Error("Набор правил должен быть массивом.");
    }

    const ids = new Set<string>();
    const validatedRules = rules.map((rule) => {
        const validatedRule = createMotivationEventRule(rule);

        if (ids.has(validatedRule.id)) {
            throw new Error(
                `Правило влияния события с ID "${validatedRule.id}" уже существует в наборе.`,
            );
        }

        ids.add(validatedRule.id);
        return validatedRule;
    });

    return {
        rules: validatedRules,
    };
}

/** Возвращает правила для точного типа события в порядке регистрации. */
export function getMotivationRulesForEvent(
    ruleSet: MotivationEventRuleSet,
    eventType: string,
): ReadonlyArray<Readonly<MotivationEventRule>> {
    if (!ruleSet || !Array.isArray(ruleSet.rules)) {
        throw new Error("Передан некорректный набор правил влияния событий.");
    }

    if (typeof eventType !== "string" || !eventType.trim()) {
        throw new Error("Для поиска правил нужно указать тип события.");
    }

    return ruleSet.rules
        .filter((rule) => rule.eventType === eventType)
        .map((rule) => ({ ...rule }));
}
