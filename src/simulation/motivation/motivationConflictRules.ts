import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";

/**
 * Описание потенциального конфликта двух жизненных мотиваций.
 *
 * Конфликт не означает, что персонаж не может иметь обе мотивации.
 * Он описывает возможное внутреннее напряжение при попытке следовать
 * обоим стремлениям одновременно.
 */
export interface MotivationConflictRule {
    id: string;
    motivationA: MotivationId;
    motivationB: MotivationId;

    /** Потенциальная сила противоречия: 0–100. */
    tension: number;

    /** Объяснение, в чём именно может заключаться противоречие. */
    description: string;
}

export type MotivationConflictRuleInput = MotivationConflictRule;

/** Набор правил потенциальных конфликтов мотиваций. */
export interface MotivationConflictRuleSet {
    rules: ReadonlyArray<MotivationConflictRule>;
}

function validateRule(rule: MotivationConflictRuleInput): void {
    if (!rule || typeof rule !== "object") {
        throw new Error("Передано некорректное правило конфликта мотиваций.");
    }

    if (typeof rule.id !== "string" || !rule.id.trim()) {
        throw new Error("У правила конфликта должен быть непустой ID.");
    }

    if (
        typeof rule.motivationA !== "string" ||
        !Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, rule.motivationA)
    ) {
        throw new Error(`Неизвестная первая мотивация в правиле конфликта: "${rule.motivationA}".`);
    }

    if (
        typeof rule.motivationB !== "string" ||
        !Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, rule.motivationB)
    ) {
        throw new Error(`Неизвестная вторая мотивация в правиле конфликта: "${rule.motivationB}".`);
    }

    if (rule.motivationA === rule.motivationB) {
        throw new Error("Правило конфликта должно связывать две разные мотивации.");
    }

    if (
        typeof rule.tension !== "number" ||
        !Number.isFinite(rule.tension) ||
        rule.tension < 0 ||
        rule.tension > 100
    ) {
        throw new Error("Сила конфликта должна быть числом от 0 до 100.");
    }

    if (typeof rule.description !== "string" || !rule.description.trim()) {
        throw new Error("У правила конфликта должно быть описание.");
    }
}

/** Создаёт проверенную копию правила конфликта. */
export function createMotivationConflictRule(
    input: MotivationConflictRuleInput,
): MotivationConflictRule {
    validateRule(input);

    return {
        ...input,
        id: input.id.trim(),
        description: input.description.trim(),
    };
}

/**
 * Создаёт набор правил.
 *
 * Пары мотиваций считаются симметричными: A–B и B–A — один и тот же
 * потенциальный конфликт. Повторные пары и ID запрещены.
 */
export function createMotivationConflictRuleSet(
    rules: readonly MotivationConflictRuleInput[],
): MotivationConflictRuleSet {
    if (!Array.isArray(rules)) {
        throw new Error("Набор правил конфликтов должен быть массивом.");
    }

    const ids = new Set<string>();
    const pairs = new Set<string>();
    const validatedRules: MotivationConflictRule[] = [];

    for (const input of rules) {
        const rule = createMotivationConflictRule(input);

        if (ids.has(rule.id)) {
            throw new Error(`ID правила конфликта "${rule.id}" повторяется.`);
        }

        const pair = [rule.motivationA, rule.motivationB].sort().join("|");

        if (pairs.has(pair)) {
            throw new Error(
                `Для пары мотиваций "${rule.motivationA}" и "${rule.motivationB}" уже существует правило конфликта.`,
            );
        }

        ids.add(rule.id);
        pairs.add(pair);
        validatedRules.push(rule);
    }

    return {
        rules: validatedRules,
    };
}

/** Возвращает все правила конфликтов, в которых участвует мотивация. */
export function getMotivationConflicts(
    ruleSet: MotivationConflictRuleSet,
    motivationId: MotivationId,
): MotivationConflictRule[] {
    if (!ruleSet || !Array.isArray(ruleSet.rules)) {
        throw new Error("Передан некорректный набор правил конфликтов.");
    }

    if (!Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, motivationId)) {
        throw new Error(`Неизвестная мотивация: "${motivationId}".`);
    }

    return ruleSet.rules
        .filter(
            (rule) =>
                rule.motivationA === motivationId ||
                rule.motivationB === motivationId,
        )
        .map((rule) => ({ ...rule }));
}

/** Ищет правило для пары мотиваций независимо от порядка их ID. */
export function getMotivationConflict(
    ruleSet: MotivationConflictRuleSet,
    motivationA: MotivationId,
    motivationB: MotivationId,
): MotivationConflictRule | undefined {
    if (!ruleSet || !Array.isArray(ruleSet.rules)) {
        throw new Error("Передан некорректный набор правил конфликтов.");
    }

    if (
        !Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, motivationA) ||
        !Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, motivationB)
    ) {
        throw new Error("Для поиска конфликта указана неизвестная мотивация.");
    }

    const rule = ruleSet.rules.find(
        (candidate) =>
            (candidate.motivationA === motivationA &&
                candidate.motivationB === motivationB) ||
            (candidate.motivationA === motivationB &&
                candidate.motivationB === motivationA),
    );

    return rule ? { ...rule } : undefined;
}
