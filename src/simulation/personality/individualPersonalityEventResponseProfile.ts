import {
    PERSONALITY_EVENT_RESPONSE_CATALOG,
    type PersonalityEventResponseParameterId,
} from "./personalityEventResponseCatalog";

/** Полный набор индивидуальных значений параметров реакции на события. */
export type PersonalityEventResponseValues = Record<
    PersonalityEventResponseParameterId,
    number
>;

export interface IndividualPersonalityEventResponseProfile {
    characterId: string;
    parameters: PersonalityEventResponseValues;
    createdAtMinute: number;
    lastUpdatedMinute: number;
}

export interface IndividualPersonalityEventResponseProfileInput {
    characterId: string;
    parameters: PersonalityEventResponseValues;
    createdAtMinute: number;
}

function validateMinute(value: number, field: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`Поле "${field}" должно быть целым числом не меньше нуля.`);
    }
}

function validateParameters(
    parameters: PersonalityEventResponseValues,
): PersonalityEventResponseValues {
    if (!parameters || typeof parameters !== "object" || Array.isArray(parameters)) {
        throw new Error("Параметры индивидуальной реакции должны быть объектом.");
    }

    const knownIds = Object.keys(PERSONALITY_EVENT_RESPONSE_CATALOG);
    const suppliedIds = Object.keys(parameters);

    for (const id of knownIds) {
        if (!Object.prototype.hasOwnProperty.call(parameters, id)) {
            throw new Error(`В профиле отсутствует параметр реакции "${id}".`);
        }
    }

    for (const id of suppliedIds) {
        if (!Object.prototype.hasOwnProperty.call(PERSONALITY_EVENT_RESPONSE_CATALOG, id)) {
            throw new Error(`В профиле указан неизвестный параметр реакции "${id}".`);
        }
    }

    const copy = {} as PersonalityEventResponseValues;

    for (const rawId of knownIds) {
        const id = rawId as PersonalityEventResponseParameterId;
        const value = parameters[id];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(`Значение параметра реакции "${id}" должно быть числом от 0 до 100.`);
        }

        copy[id] = value;
    }

    return copy;
}

/**
 * Создаёт полный индивидуальный профиль.
 *
 * Все значения задаются явно: автоматические нейтральные значения или
 * случайная генерация здесь намеренно не используются.
 */
export function createIndividualPersonalityEventResponseProfile(
    input: IndividualPersonalityEventResponseProfileInput,
): IndividualPersonalityEventResponseProfile {
    if (!input || typeof input !== "object") {
        throw new Error("Для создания профиля реакции на события нужны входные данные.");
    }

    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error("Для профиля реакции на события нужен идентификатор персонажа.");
    }

    validateMinute(input.createdAtMinute, "createdAtMinute");

    return {
        characterId: input.characterId.trim(),
        parameters: validateParameters(input.parameters),
        createdAtMinute: input.createdAtMinute,
        lastUpdatedMinute: input.createdAtMinute,
    };
}

/** Возвращает значение одного параметра реакции. */
export function getPersonalityEventResponseParameterValue(
    profile: IndividualPersonalityEventResponseProfile,
    parameterId: PersonalityEventResponseParameterId,
): number {
    if (!profile || !profile.parameters ||
        !Object.prototype.hasOwnProperty.call(profile.parameters, parameterId)) {
        throw new Error("В профиле отсутствует параметр реакции: " + String(parameterId) + ".");
    }

    return profile.parameters[parameterId];
}
