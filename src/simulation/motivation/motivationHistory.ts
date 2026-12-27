import type { MotivationId } from "./motivationCatalog";
import type { IndividualMotivationSettings } from "./individualMotivationsProfile";

/**
 * Запись об изменении жизненной мотивации конкретного персонажа.
 *
 * История фиксирует факт изменения, но сама не изменяет индивидуальный
 * профиль мотиваций и не определяет, какие события должны его менять.
 */
export interface MotivationChangeRecord {
    /** Уникальный идентификатор записи, создаваемый вызывающей системой. */
    id: string;

    characterId: string;
    motivationId: MotivationId;

    previous: IndividualMotivationSettings;
    current: IndividualMotivationSettings;

    /** Человекочитаемое объяснение причины изменения. */
    reason: string;

    /** Игровое время изменения в минутах от начала симуляции. */
    occurredAtMinute: number;
}

export type CreateMotivationChangeRecordInput = MotivationChangeRecord;

function validateSettings(
    settings: IndividualMotivationSettings,
    label: string,
): void {
    if (!settings || typeof settings.enabled !== "boolean") {
        throw new Error(`Настройка "${label}.enabled" должна быть логическим значением.`);
    }

    if (
        typeof settings.importance !== "number" ||
        !Number.isFinite(settings.importance) ||
        settings.importance < 0 ||
        settings.importance > 100
    ) {
        throw new Error(
            `Настройка "${label}.importance" должна быть числом от 0 до 100.`,
        );
    }
}

/**
 * Создаёт проверенную запись истории изменения мотивации.
 *
 * Идентификатор записи и причина передаются вызывающей системой:
 * этот модуль не генерирует ID и не пытается угадать причину события.
 */
export function createMotivationChangeRecord(
    input: CreateMotivationChangeRecordInput,
): MotivationChangeRecord {
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("Для записи изменения мотивации нужен идентификатор.");
    }

    if (
        typeof input.characterId !== "string" ||
        !input.characterId.trim()
    ) {
        throw new Error("Для записи изменения мотивации нужен ID персонажа.");
    }

    if (typeof input.reason !== "string" || !input.reason.trim()) {
        throw new Error("Для записи изменения мотивации нужно указать причину.");
    }

    if (
        typeof input.occurredAtMinute !== "number" ||
        !Number.isFinite(input.occurredAtMinute) ||
        input.occurredAtMinute < 0
    ) {
        throw new Error("Игровое время изменения должно быть неотрицательным числом.");
    }

    validateSettings(input.previous, "previous");
    validateSettings(input.current, "current");

    if (
        input.previous.enabled === input.current.enabled &&
        input.previous.importance === input.current.importance
    ) {
        throw new Error("Нельзя записать изменение, если настройка не изменилась.");
    }

    return {
        ...input,
        previous: { ...input.previous },
        current: { ...input.current },
    };
}
