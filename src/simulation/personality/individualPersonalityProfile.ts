import {
    PERSONALITY_TRAIT_CATALOG,
    type PersonalityTraitId,
} from "./personalityCatalog";

/**
 * Числовые значения устойчивых черт конкретного персонажа.
 * Каждая черта обязательна: профиль нельзя незаметно заполнить
 * одинаковыми нейтральными значениями.
 */
export type PersonalityTraitValues = Record<PersonalityTraitId, number>;

export interface IndividualPersonalityProfile {
    characterId: string;
    traits: PersonalityTraitValues;
    createdAtMinute: number;
    lastUpdatedMinute: number;
}

export interface IndividualPersonalityProfileInput {
    characterId: string;
    traits: PersonalityTraitValues;
    createdAtMinute: number;
}

function validateMinute(value: number, field: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(
            `Поле "${field}" должно быть целым числом не меньше нуля.`,
        );
    }
}

function validateTraits(
    traits: PersonalityTraitValues,
): PersonalityTraitValues {
    if (!traits || typeof traits !== "object" || Array.isArray(traits)) {
        throw new Error("Черты личности должны быть объектом со значениями всех характеристик.");
    }

    const knownTraitIds = Object.keys(PERSONALITY_TRAIT_CATALOG);
    const suppliedTraitIds = Object.keys(traits);

    for (const traitId of knownTraitIds) {
        if (!Object.prototype.hasOwnProperty.call(traits, traitId)) {
            throw new Error(`В профиле отсутствует черта характера "${traitId}".`);
        }
    }

    for (const traitId of suppliedTraitIds) {
        if (!Object.prototype.hasOwnProperty.call(PERSONALITY_TRAIT_CATALOG, traitId)) {
            throw new Error(`В профиле указана неизвестная черта характера "${traitId}".`);
        }
    }

    const copy = {} as PersonalityTraitValues;

    for (const rawTraitId of knownTraitIds) {
        const traitId = rawTraitId as PersonalityTraitId;
        const value = traits[traitId];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Значение черты "${traitId}" должно быть числом от 0 до 100.`,
            );
        }

        copy[traitId] = value;
    }

    return copy;
}

/**
 * Создаёт полный индивидуальный профиль личности.
 *
 * Все 38 значений должны быть переданы явно. Функция не генерирует
 * случайную личность и не подменяет отсутствующие черты нейтральными 50.
 * Алгоритм процедурного формирования индивидуальности будет отдельным
 * этапом и сможет использовать эту фабрику для проверки результата.
 */
export function createIndividualPersonalityProfile(
    input: IndividualPersonalityProfileInput,
): IndividualPersonalityProfile {
    if (!input || typeof input !== "object") {
        throw new Error("Для создания профиля личности нужны входные данные.");
    }

    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error("Для профиля личности нужен идентификатор персонажа.");
    }

    validateMinute(input.createdAtMinute, "createdAtMinute");

    return {
        characterId: input.characterId.trim(),
        traits: validateTraits(input.traits),
        createdAtMinute: input.createdAtMinute,
        lastUpdatedMinute: input.createdAtMinute,
    };
}

/** Возвращает значение одной черты характера. */
export function getPersonalityTraitValue(
    profile: IndividualPersonalityProfile,
    traitId: PersonalityTraitId,
): number {
    return profile.traits[traitId];
}
