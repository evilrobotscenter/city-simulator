import {
    applyMotivationConflictContextEvent,
    type ApplyMotivationConflictContextEventResult,
} from "./motivationConflictContextEventApplication";
import {
    createMotivationConflictContextEventHistoryRecord,
    type MotivationConflictContextEventHistoryRecord,
} from "./motivationConflictContextEventHistory";
import {
    addCharacterMotivationConflictContextEventHistoryRecord,
} from "./motivationConflictContextEventHistoryStore";
import type { MotivationConflictContextEventRuleSet } from "./motivationConflictContextEventRules";

export interface ApplyMotivationConflictContextEventWithHistoryInput {
    /** Уникальный ID конкретного игрового события. */
    eventId: string;
    /** Человекочитаемое описание произошедшего события. */
    eventDescription: string;
    /** Игровое время события в минутах от начала симуляции. */
    occurredAtMinute: number;
}

export interface ApplyMotivationConflictContextEventWithHistoryResult {
    application: ApplyMotivationConflictContextEventResult;
    records: MotivationConflictContextEventHistoryRecord[];
}

/**
 * Применяет правила события и сохраняет отдельную запись истории
 * для каждого успешно изменённого контекстного фактора.
 *
 * ID записи строится из ID события и ID правила. Сначала изменяется фактор,
 * затем сохраняется запись. Как и базовый обработчик, функция не транзакционная.
 */
export function applyMotivationConflictContextEventWithHistory(
    characterId: string,
    eventType: string,
    ruleSet: MotivationConflictContextEventRuleSet,
    input: ApplyMotivationConflictContextEventWithHistoryInput,
): ApplyMotivationConflictContextEventWithHistoryResult {
    if (!input || typeof input !== "object") {
        throw new Error("Для записи истории нужно передать данные события.");
    }

    if (typeof input.eventId !== "string" || !input.eventId.trim()) {
        throw new Error("У игрового события должен быть непустой ID.");
    }

    if (
        typeof input.eventDescription !== "string" ||
        !input.eventDescription.trim()
    ) {
        throw new Error("Для записи истории нужно описание события.");
    }

    if (
        typeof input.occurredAtMinute !== "number" ||
        !Number.isFinite(input.occurredAtMinute) ||
        input.occurredAtMinute < 0
    ) {
        throw new Error("Игровое время события должно быть неотрицательным числом.");
    }

    const normalizedEventId = input.eventId.trim();
    const records: MotivationConflictContextEventHistoryRecord[] = [];
    const application = applyMotivationConflictContextEvent(
        characterId,
        eventType,
        ruleSet,
        (rule, previousFactor, currentFactor) => {
            const factorId = rule.effect === "remove"
                ? rule.factorId
                : rule.factor.id;

            const record = createMotivationConflictContextEventHistoryRecord({
                id: `${normalizedEventId}:${rule.id}`,
                eventId: normalizedEventId,
                characterId,
                eventType,
                eventDescription: input.eventDescription,
                ruleId: rule.id,
                effect: rule.effect,
                factorId,
                previousFactor,
                currentFactor,
                occurredAtMinute: input.occurredAtMinute,
            });

            addCharacterMotivationConflictContextEventHistoryRecord(record);
            records.push(record);
        },
    );

    return {
        application,
        records,
    };
}
