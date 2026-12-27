import type { IndividualMotivationsProfile } from "./individualMotivationsProfile";
import {
    applyMotivationEventRuleWithHistory,
    type ApplyMotivationEventWithHistoryInput,
    type ApplyMotivationEventWithHistoryResult,
} from "./motivationEventRuleHistory";
import { addCharacterMotivationHistoryRecord } from "./motivationHistoryStore";
import type { MotivationEventRule } from "./motivationEventRules";

/**
 * Применяет правило жизненного события и сохраняет созданную запись
 * в хранилище истории мотиваций.
 *
 * Профиль персонажа не сохраняется автоматически: вызывающая система
 * сама решает, где хранить возвращённый новый профиль.
 */
export function applyMotivationEventRuleAndStoreHistory(
    profile: IndividualMotivationsProfile,
    rule: MotivationEventRule,
    input: ApplyMotivationEventWithHistoryInput,
): ApplyMotivationEventWithHistoryResult {
    const result = applyMotivationEventRuleWithHistory(profile, rule, input);

    if (result.record !== null) {
        addCharacterMotivationHistoryRecord(result.record);
    }

    return result;
}
