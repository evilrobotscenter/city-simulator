import type { IndividualMotivationsProfile } from "./individualMotivationsProfile";
import {
    evaluateMotivationConflicts,
    type EvaluatedMotivationConflict,
} from "./motivationConflictEvaluation";
import type { MotivationConflictRuleSet } from "./motivationConflictRules";
import {
    applyMotivationConflictContext,
    type ContextualMotivationConflict,
} from "./motivationConflictContextEvaluation";
import {
    getCharacterMotivationConflictContextFactors,
} from "./motivationConflictContextStore";

/**
 * Рассчитывает конфликты мотиваций персонажа с учётом его действующих
 * контекстных обстоятельств из отдельного хранилища.
 *
 * Сначала оценивается потенциальная сила конфликтов по индивидуальному
 * профилю мотиваций, затем к ним применяются текущие обстоятельства NPC.
 * Функция ничего не записывает и не изменяет в профилях или хранилище.
 */
export function evaluateCharacterMotivationConflicts(
    characterId: string,
    ruleSet: MotivationConflictRuleSet,
    profile: IndividualMotivationsProfile,
): ContextualMotivationConflict[] {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("Для оценки конфликтов нужен корректный ID персонажа.");
    }

    if (!profile || profile.characterId !== characterId) {
        throw new Error(
            "ID персонажа не совпадает с ID индивидуального профиля мотиваций.",
        );
    }

    const conflicts: EvaluatedMotivationConflict[] =
        evaluateMotivationConflicts(ruleSet, profile);
    const contextFactors =
        getCharacterMotivationConflictContextFactors(characterId);

    return applyMotivationConflictContext(conflicts, contextFactors);
}
