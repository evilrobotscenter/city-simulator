import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";
import {
    createMotivationConflictRuleSet,
    type MotivationConflictRule,
    type MotivationConflictRuleSet,
} from "./motivationConflictRules";
import type { IndividualMotivationsProfile } from "./individualMotivationsProfile";

/** Конфликт мотиваций, рассчитанный для конкретного персонажа. */
export interface EvaluatedMotivationConflict {
    ruleId: string;
    motivationA: MotivationId;
    motivationB: MotivationId;
    importanceA: number;
    importanceB: number;
    baseTension: number;
    intensity: number;
}

/**
 * Рассчитывает выраженность конфликта с учётом важности обеих мотиваций.
 *
 * Геометрическое среднее не позволяет одной очень важной мотивации
 * полностью компенсировать почти безразличное отношение к другой.
 */
function calculateConflictIntensity(
    tension: number,
    importanceA: number,
    importanceB: number,
): number {
    const combinedImportance = Math.sqrt(
        (importanceA / 100) * (importanceB / 100),
    );

    return tension * combinedImportance;
}

function validateProfile(profile: IndividualMotivationsProfile): void {
    if (
        !profile ||
        typeof profile !== "object" ||
        typeof profile.characterId !== "string" ||
        !profile.characterId.trim() ||
        !profile.motivations ||
        typeof profile.motivations !== "object"
    ) {
        throw new Error("Передан некорректный индивидуальный профиль мотиваций.");
    }

    for (const rawId of Object.keys(MOTIVATION_CATALOG)) {
        const motivationId = rawId as MotivationId;
        const setting = profile.motivations[motivationId];

        if (
            !setting ||
            typeof setting.enabled !== "boolean" ||
            typeof setting.importance !== "number" ||
            !Number.isFinite(setting.importance) ||
            setting.importance < 0 ||
            setting.importance > 100
        ) {
            throw new Error(
                `Некорректные индивидуальные настройки мотивации "${motivationId}".`,
            );
        }
    }

    for (const rawId of Object.keys(profile.motivations)) {
        if (!Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, rawId)) {
            throw new Error(`Неизвестная мотивация в профиле: "${rawId}".`);
        }
    }
}

/**
 * Оценивает все конфликты, актуальные для конкретного NPC.
 *
 * В расчёт попадают только пары, у которых обе мотивации включены.
 * Результат отсортирован по выраженности конфликта по убыванию.
 * Исходные правила и профиль не изменяются.
 */
export function evaluateMotivationConflicts(
    ruleSet: MotivationConflictRuleSet,
    profile: IndividualMotivationsProfile,
): EvaluatedMotivationConflict[] {
    validateProfile(profile);

    if (!ruleSet || !Array.isArray(ruleSet.rules)) {
        throw new Error("Передан некорректный набор правил конфликтов.");
    }

    const validatedRuleSet = createMotivationConflictRuleSet(
        ruleSet.rules as readonly MotivationConflictRule[],
    );

    const evaluated: EvaluatedMotivationConflict[] = [];

    for (const rule of validatedRuleSet.rules) {
        const settingA = profile.motivations[rule.motivationA];
        const settingB = profile.motivations[rule.motivationB];

        if (!settingA.enabled || !settingB.enabled) {
            continue;
        }

        evaluated.push({
            ruleId: rule.id,
            motivationA: rule.motivationA,
            motivationB: rule.motivationB,
            importanceA: settingA.importance,
            importanceB: settingB.importance,
            baseTension: rule.tension,
            intensity: calculateConflictIntensity(
                rule.tension,
                settingA.importance,
                settingB.importance,
            ),
        });
    }

    return evaluated
        .map((conflict, index) => ({ conflict, index }))
        .sort(
            (a, b) =>
                b.conflict.intensity - a.conflict.intensity ||
                a.index - b.index,
        )
        .map(({ conflict }) => conflict);
}
