import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";
import {
    type IndividualMotivationSettings,
    type IndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    createMotivationChangeRecord,
    type MotivationChangeRecord,
} from "./motivationHistory";

/** Данные, необходимые для изменения одной мотивации персонажа. */
export interface ChangeIndividualMotivationInput {
    /** ID новой записи истории. Генерируется вызывающей системой. */
    recordId: string;

    motivationId: MotivationId;
    settings: IndividualMotivationSettings;

    /** Явная причина изменения. */
    reason: string;

    /** Игровое время изменения в минутах от начала симуляции. */
    occurredAtMinute: number;
}

export interface ChangeIndividualMotivationResult {
    /** Новый профиль. Исходный профиль не изменяется. */
    profile: IndividualMotivationsProfile;

    /** Запись, описывающая выполненное изменение. */
    record: MotivationChangeRecord;
}

/**
 * Изменяет одну мотивацию в индивидуальном профиле и создаёт запись истории.
 *
 * Функция не хранит профиль и историю самостоятельно, не генерирует ID
 * и не определяет причины изменений. Эти обязанности остаются у вызывающей
 * системы. Если входные данные некорректны или настройка не изменилась,
 * функция выбрасывает ошибку и не затрагивает исходный профиль.
 */
export function changeIndividualMotivation(
    profile: IndividualMotivationsProfile,
    input: ChangeIndividualMotivationInput,
): ChangeIndividualMotivationResult {
    if (
        !profile ||
        typeof profile.characterId !== "string" ||
        !profile.characterId.trim() ||
        !profile.motivations
    ) {
        throw new Error("Передан некорректный индивидуальный профиль мотиваций.");
    }

    if (
        !Object.prototype.hasOwnProperty.call(
            MOTIVATION_CATALOG,
            input.motivationId,
        )
    ) {
        throw new Error(`Неизвестная мотивация: "${input.motivationId}".`);
    }

    const previous = profile.motivations[input.motivationId];

    if (!previous) {
        throw new Error(
            `В профиле отсутствуют настройки мотивации "${input.motivationId}".`,
        );
    }

    const record = createMotivationChangeRecord({
        id: input.recordId,
        characterId: profile.characterId,
        motivationId: input.motivationId,
        previous,
        current: input.settings,
        reason: input.reason,
        occurredAtMinute: input.occurredAtMinute,
    });

    const nextProfile: IndividualMotivationsProfile = {
        ...profile,
        motivations: {
            ...profile.motivations,
            [input.motivationId]: { ...record.current },
        },
    };

    return {
        profile: nextProfile,
        record,
    };
}
