import type { IndividualMotivationsProfile } from "./individualMotivationsProfile";
import {
    changeIndividualMotivation,
    type ChangeIndividualMotivationResult,
} from "./motivationChanges";
import type { MotivationChangeRecord } from "./motivationHistory";
import {
    applyMotivationEventRule,
} from "./motivationEventRuleApplication";
import type { MotivationEventRule } from "./motivationEventRules";

/** Данные о конкретном произошедшем событии. */
export interface ApplyMotivationEventWithHistoryInput {
    /** ID записи истории. Генерируется вызывающей системой. */
    recordId: string;

    /** Краткое описание конкретного события, произошедшего с персонажем. */
    eventDescription: string;

    /** Игровое время события в минутах от начала симуляции. */
    occurredAtMinute: number;
}

/** Результат применения правила с возможной записью истории. */
export interface ApplyMotivationEventWithHistoryResult {
    /** Новый профиль при изменении; исходный профиль, если изменений нет. */
    profile: IndividualMotivationsProfile;

    /** null, если правило не изменило настройки мотивации. */
    record: MotivationChangeRecord | null;

    /** Изменились ли настройки фактически. */
    changed: boolean;
}

/**
 * Применяет правило жизненного события и фиксирует результат в виде записи.
 *
 * Функция не сохраняет профиль и запись в хранилище: это остаётся задачей
 * вызывающей системы. Если настройки не изменились, запись не создаётся.
 */
export function applyMotivationEventRuleWithHistory(
    profile: IndividualMotivationsProfile,
    rule: MotivationEventRule,
    input: ApplyMotivationEventWithHistoryInput,
): ApplyMotivationEventWithHistoryResult {
    if (
        !input ||
        typeof input.recordId !== "string" ||
        !input.recordId.trim()
    ) {
        throw new Error("Для записи истории нужен идентификатор.");
    }

    if (
        typeof input.eventDescription !== "string" ||
        !input.eventDescription.trim()
    ) {
        throw new Error("Для фиксации события нужно указать его описание.");
    }

    if (
        typeof input.occurredAtMinute !== "number" ||
        !Number.isFinite(input.occurredAtMinute) ||
        input.occurredAtMinute < 0
    ) {
        throw new Error("Игровое время события должно быть неотрицательным числом.");
    }

    const application = applyMotivationEventRule(profile, rule);

    if (!application.changed) {
        return {
            profile: application.profile,
            record: null,
            changed: false,
        };
    }

    const change: ChangeIndividualMotivationResult = changeIndividualMotivation(
        profile,
        {
            recordId: input.recordId,
            motivationId: rule.motivationId,
            settings: application.current,
            reason: `Событие "${rule.eventType}": ${input.eventDescription.trim()}`,
            occurredAtMinute: input.occurredAtMinute,
        },
    );

    return {
        profile: change.profile,
        record: change.record,
        changed: true,
    };
}
