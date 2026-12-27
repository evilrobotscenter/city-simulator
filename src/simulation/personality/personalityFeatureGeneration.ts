import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";
import {
    createIndividualPersonalityFeatureProfile,
    type IndividualPersonalityFeatureProfile,
    type PersonalityFeatureValues,
} from "./individualPersonalityFeatureProfile";
import {
    createDefaultPersonalityFeatureRelationSet,
    createPersonalityFeatureRelationSet,
    type PersonalityFeatureRelationSet,
} from "./personalityFeatureRelations";
import {
    createPersonalityRandom,
    type PersonalitySeed,
} from "./personalityRandom";

/** Максимальная доля влияния одной связи на отклонение от середины шкалы. */
const MAX_RELATION_INFLUENCE = 0.12;

function clamp(value: number): number {
    return Math.max(0, Math.min(100, value));
}

/** Сумма равномерных выборок создаёт мягкое распределение вокруг центра. */
function sampleCenteredNoise(random: ReturnType<typeof createPersonalityRandom>): number {
    let total = 0;
    for (let index = 0; index < 6; index += 1) {
        total += random.next();
    }
    return total - 3;
}

function generateBaseFeatureValue(
    random: ReturnType<typeof createPersonalityRandom>,
): number {
    const roll = random.next();

    if (roll < 0.72) {
        return clamp(50 + sampleCenteredNoise(random) * 22);
    }

    if (roll < 0.92) {
        const pole = random.next() < 0.5 ? 18 : 82;
        return clamp(pole + sampleCenteredNoise(random) * 8);
    }

    const pole = random.next() < 0.5 ? 5 : 95;
    return clamp(pole + sampleCenteredNoise(random) * 4);
}

/**
 * Генерирует базовые значения независимо, затем применяет связи симметрично.
 * Поэтому результат не зависит от порядка особенностей в каталоге.
 * potentialTension не задаёт числовую корреляцию: противоречивые сочетания
 * остаются возможными и не подавляются генератором.
 */
function applyRelations(
    baseValues: PersonalityFeatureValues,
    relationSet: PersonalityFeatureRelationSet,
): PersonalityFeatureValues {
    const adjustments: Record<PersonalityFeatureId, number> = {} as Record<
        PersonalityFeatureId,
        number
    >;

    for (const rawId of Object.keys(PERSONALITY_FEATURE_CATALOG)) {
        adjustments[rawId as PersonalityFeatureId] = 0;
    }

    for (const relation of relationSet.relations) {
        if (relation.kind === "potentialTension") {
            continue;
        }

        const aDeviation = baseValues[relation.featureA] - 50;
        const bDeviation = baseValues[relation.featureB] - 50;
        const multiplier =
            (relation.strength / 100) * MAX_RELATION_INFLUENCE;

        const aInfluence = bDeviation * multiplier;
        const bInfluence = aDeviation * multiplier;

        if (relation.kind === "positiveTendency") {
            adjustments[relation.featureA] += aInfluence;
            adjustments[relation.featureB] += bInfluence;
        } else {
            adjustments[relation.featureA] -= aInfluence;
            adjustments[relation.featureB] -= bInfluence;
        }
    }

    const result = {} as PersonalityFeatureValues;
    for (const rawId of Object.keys(PERSONALITY_FEATURE_CATALOG)) {
        const featureId = rawId as PersonalityFeatureId;
        result[featureId] = clamp(
            baseValues[featureId] + adjustments[featureId],
        );
    }

    return result;
}

/**
 * Генерирует все 20 исходных психологических особенностей.
 *
 * Одинаковые seed и набор связей дают одинаковый результат.
 * Значения описывают исходные предрасположенности, а не биографию:
 * влияние пережитых событий будет отдельным последующим механизмом.
 */
export function generatePersonalityFeatureValues(
    seed: PersonalitySeed,
    relationSet: PersonalityFeatureRelationSet = createDefaultPersonalityFeatureRelationSet(),
): PersonalityFeatureValues {
    if (!relationSet || !Array.isArray(relationSet.relations)) {
        throw new Error("Передан некорректный набор взаимосвязей психологических особенностей.");
    }

    const validatedSet = createPersonalityFeatureRelationSet(relationSet.relations);
    const random = createPersonalityRandom(seed);
    const baseValues = {} as PersonalityFeatureValues;

    for (const rawId of Object.keys(PERSONALITY_FEATURE_CATALOG)) {
        const featureId = rawId as PersonalityFeatureId;
        baseValues[featureId] = generateBaseFeatureValue(random);
    }

    return applyRelations(baseValues, validatedSet);
}

/** Генерирует и проверяет полный индивидуальный профиль особенностей. */
export function generateIndividualPersonalityFeatureProfile(input: {
    characterId: string;
    createdAtMinute: number;
    seed: PersonalitySeed;
    relationSet?: PersonalityFeatureRelationSet;
}): IndividualPersonalityFeatureProfile {
    if (!input || typeof input !== "object") {
        throw new Error("Для генерации психологических особенностей нужны входные данные.");
    }

    const features = generatePersonalityFeatureValues(
        input.seed,
        input.relationSet ?? createDefaultPersonalityFeatureRelationSet(),
    );

    return createIndividualPersonalityFeatureProfile({
        characterId: input.characterId,
        features,
        createdAtMinute: input.createdAtMinute,
    });
}
