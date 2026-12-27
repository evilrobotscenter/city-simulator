import {
    PERSONALITY_TRAIT_CATALOG,
    type PersonalityTraitId,
} from "./personalityCatalog";
import {
    createIndividualPersonalityProfile,
    type IndividualPersonalityProfile,
    type PersonalityTraitValues,
} from "./individualPersonalityProfile";
import {
    createDefaultPersonalityTraitRelationSet,
    type PersonalityTraitRelation,
    type PersonalityTraitRelationSet,
} from "./personalityTraitRelations";
import {
    createPersonalityRandom,
    type PersonalitySeed,
    type PersonalityRandomSource,
} from "./personalityRandom";

/**
 * Настройки мягкого влияния связей на генерируемые значения.
 * Даже при strength=100 сдвиг ограничен небольшой долей шкалы.
 */
const MAX_RELATION_INFLUENCE = 0.16;

function clampTraitValue(value: number): number {
    return Math.max(0, Math.min(100, value));
}

/** Сумма равномерных выборок даёт плавное распределение без внешних библиотек. */
function sampleCenteredNoise(
    random: PersonalityRandomSource,
): number {
    let total = 0;

    for (let index = 0; index < 6; index += 1) {
        total += random.next();
    }

    return total - 3;
}

/**
 * Базовое распределение — смесь обычных, выраженных и редких крайних значений.
 * Поэтому большинство черт не скучивается около 50, но экстремумы не становятся нормой.
 */
function generateBaseTraitValue(
    random: PersonalityRandomSource,
): number {
    const distributionRoll = random.next();

    if (distributionRoll < 0.72) {
        return 50 + sampleCenteredNoise(random) * 22;
    }

    if (distributionRoll < 0.92) {
        const pole = random.next() < 0.5 ? 18 : 82;
        return pole + sampleCenteredNoise(random) * 8;
    }

    const pole = random.next() < 0.5 ? 5 : 95;
    return pole + sampleCenteredNoise(random) * 4;
}

function getEarlierTraitValue(
    traits: Partial<PersonalityTraitValues>,
    traitId: PersonalityTraitId,
): number | undefined {
    return traits[traitId];
}

/**
 * Связи корректируют только черту, которая ещё генерируется.
 * Это делает результат предсказуемым и исключает циклическое пересчитывание.
 */
function applyRelationInfluence(
    value: number,
    traitId: PersonalityTraitId,
    generatedTraits: Partial<PersonalityTraitValues>,
    relations: readonly PersonalityTraitRelation[],
): number {
    let adjustedValue = value;

    for (const relation of relations) {
        let otherTraitId: PersonalityTraitId;

        if (relation.traitA === traitId) {
            otherTraitId = relation.traitB;
        } else if (relation.traitB === traitId) {
            otherTraitId = relation.traitA;
        } else {
            continue;
        }

        const otherValue = getEarlierTraitValue(generatedTraits, otherTraitId);

        // Связь учитывается только тогда, когда вторая черта уже сформирована.
        if (otherValue === undefined) {
            continue;
        }

        const influence =
            (otherValue - 50) *
            (relation.strength / 100) *
            MAX_RELATION_INFLUENCE;

        if (relation.kind === "positiveTendency") {
            adjustedValue += influence;
        } else if (relation.kind === "inverseTendency") {
            adjustedValue -= influence;
        }
        // potentialTension намеренно не задаёт направление числовой корреляции:
        // противоречивое сочетание должно оставаться возможным, а не обязательным.
    }

    return clampTraitValue(adjustedValue);
}

/**
 * Генерирует полный набор 38 черт характера.
 *
 * Одинаковые seed и relationSet дают одинаковый результат.
 * Каталог задаёт стабильный порядок генерации; связи влияют мягко и не
 * запрещают необычные сочетания. Функция не изменяет входные данные.
 */
export function generatePersonalityTraitValues(
    seed: PersonalitySeed,
    relationSet: PersonalityTraitRelationSet = createDefaultPersonalityTraitRelationSet(),
): PersonalityTraitValues {
    if (!relationSet || !Array.isArray(relationSet.relations)) {
        throw new Error("Передан некорректный набор взаимосвязей личности.");
    }

    const random = createPersonalityRandom(seed);
    const generatedTraits: Partial<PersonalityTraitValues> = {};

    for (const rawTraitId of Object.keys(PERSONALITY_TRAIT_CATALOG)) {
        const traitId = rawTraitId as PersonalityTraitId;
        const baseValue = generateBaseTraitValue(random);

        generatedTraits[traitId] = applyRelationInfluence(
            baseValue,
            traitId,
            generatedTraits,
            relationSet.relations,
        );
    }

    return generatedTraits as PersonalityTraitValues;
}

/** Генерирует и проверяет полноценный профиль личности NPC. */
export function generateIndividualPersonalityProfile(input: {
    characterId: string;
    createdAtMinute: number;
    seed: PersonalitySeed;
    relationSet?: PersonalityTraitRelationSet;
}): IndividualPersonalityProfile {
    if (!input || typeof input !== "object") {
        throw new Error("Для генерации личности нужны входные данные.");
    }

    const traits = generatePersonalityTraitValues(
        input.seed,
        input.relationSet ?? createDefaultPersonalityTraitRelationSet(),
    );

    return createIndividualPersonalityProfile({
        characterId: input.characterId,
        createdAtMinute: input.createdAtMinute,
        traits,
    });
}
