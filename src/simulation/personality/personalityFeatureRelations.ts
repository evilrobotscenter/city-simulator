import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";

export type PersonalityFeatureRelationKind =
    | "positiveTendency"
    | "inverseTendency"
    | "potentialTension";

export interface PersonalityFeatureRelation {
    id: string;
    featureA: PersonalityFeatureId;
    featureB: PersonalityFeatureId;
    kind: PersonalityFeatureRelationKind;
    /** Сила предполагаемой взаимосвязи: 0–100. */
    strength: number;
    description: string;
}

export type PersonalityFeatureRelationInput = PersonalityFeatureRelation;

export interface PersonalityFeatureRelationSet {
    relations: ReadonlyArray<PersonalityFeatureRelation>;
}

/**
 * Мягкие тенденции для будущей генерации.
 * Это не причинно-следственные законы и не обязательные сочетания.
 */
export const PERSONALITY_FEATURE_RELATIONS: readonly PersonalityFeatureRelationInput[] = [
    {
        id: "conceals-vulnerability-asking-help",
        featureA: "concealsVulnerability",
        featureB: "difficultyAskingForHelp",
        kind: "positiveTendency",
        strength: 60,
        description: "Скрывающему уязвимость человеку может быть особенно трудно признаться, что ему нужна помощь.",
    },
    {
        id: "self-reliance-asking-help",
        featureA: "selfReliance",
        featureB: "difficultyAskingForHelp",
        kind: "positiveTendency",
        strength: 40,
        description: "Привычка полагаться на себя может сопровождаться нежеланием обращаться за поддержкой.",
    },
    {
        id: "abandonment-reassurance",
        featureA: "fearOfAbandonment",
        featureB: "seeksReassurance",
        kind: "positiveTendency",
        strength: 65,
        description: "Страх потерять значимые отношения может усиливать потребность в подтверждении привязанности.",
    },
    {
        id: "people-pleasing-approval",
        featureA: "peoplePleasing",
        featureB: "approvalSeeking",
        kind: "positiveTendency",
        strength: 55,
        description: "Стремление угождать окружающим может сочетаться с высокой зависимостью от их одобрения.",
    },
    {
        id: "shame-failure",
        featureA: "shameSensitivity",
        featureB: "fearOfFailure",
        kind: "positiveTendency",
        strength: 40,
        description: "Болезненная реакция на стыд может усиливать опасение ошибиться или оказаться несостоятельным.",
    },
    {
        id: "rumination-grudges",
        featureA: "rumination",
        featureB: "holdsGrudges",
        kind: "positiveTendency",
        strength: 35,
        description: "Повторное прокручивание неприятных событий может поддерживать длительное переживание обиды.",
    },
    {
        id: "guardedness-reassurance",
        featureA: "emotionalGuardedness",
        featureB: "seeksReassurance",
        kind: "potentialTension",
        strength: 45,
        description: "Человек может одновременно нуждаться в подтверждении близости и с трудом открываться другим.",
    },
    {
        id: "guilt-caretaking",
        featureA: "guiltProneness",
        featureB: "caretakingTendency",
        kind: "positiveTendency",
        strength: 30,
        description: "Склонность брать на себя вину иногда сочетается с повышенной ответственностью за благополучие близких.",
    },
    {
        id: "betrayal-guardedness",
        featureA: "suspicionAfterBetrayal",
        featureB: "emotionalGuardedness",
        kind: "positiveTendency",
        strength: 40,
        description: "Опыт предательства может сопровождаться большей осторожностью в раскрытии личных переживаний.",
    },
];

function validateRelation(input: PersonalityFeatureRelationInput): void {
    if (!input || typeof input !== "object") {
        throw new Error("Передано некорректное описание связи психологических особенностей.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У связи психологических особенностей должен быть непустой ID.");
    }

    for (const [label, featureId] of [
        ["первая", input.featureA],
        ["вторая", input.featureB],
    ] as const) {
        if (
            typeof featureId !== "string" ||
            !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureId)
        ) {
            throw new Error("Неизвестная " + label + "я психологическая особенность: " + featureId + ".");
        }
    }

    if (input.featureA === input.featureB) {
        throw new Error("Связь должна объединять две разные психологические особенности.");
    }
    if (
        input.kind !== "positiveTendency" &&
        input.kind !== "inverseTendency" &&
        input.kind !== "potentialTension"
    ) {
        throw new Error("Указан неизвестный тип взаимосвязи психологических особенностей.");
    }
    if (
        typeof input.strength !== "number" ||
        !Number.isFinite(input.strength) ||
        input.strength < 0 ||
        input.strength > 100
    ) {
        throw new Error("Сила взаимосвязи должна быть числом от 0 до 100.");
    }
    if (typeof input.description !== "string" || !input.description.trim()) {
        throw new Error("У взаимосвязи должно быть непустое описание.");
    }
}

export function createPersonalityFeatureRelation(
    input: PersonalityFeatureRelationInput,
): PersonalityFeatureRelation {
    validateRelation(input);
    return {
        ...input,
        id: input.id.trim(),
        description: input.description.trim(),
    };
}

export function createPersonalityFeatureRelationSet(
    relations: readonly PersonalityFeatureRelationInput[],
): PersonalityFeatureRelationSet {
    if (!Array.isArray(relations)) {
        throw new Error("Набор взаимосвязей должен быть массивом.");
    }

    const ids = new Set<string>();
    const pairs = new Set<string>();
    const validatedRelations: PersonalityFeatureRelation[] = [];

    for (const input of relations) {
        const relation = createPersonalityFeatureRelation(input);
        if (ids.has(relation.id)) {
            throw new Error("ID взаимосвязи " + relation.id + " повторяется.");
        }

        const pair = [relation.featureA, relation.featureB].sort().join("|");
        if (pairs.has(pair)) {
            throw new Error(
                "Для пары особенностей " + relation.featureA + " и " + relation.featureB + " уже существует взаимосвязь.",
            );
        }

        ids.add(relation.id);
        pairs.add(pair);
        validatedRelations.push(relation);
    }

    return { relations: validatedRelations };
}

export function getPersonalityFeatureRelations(
    relationSet: PersonalityFeatureRelationSet,
    featureId: PersonalityFeatureId,
): PersonalityFeatureRelation[] {
    if (!relationSet || !Array.isArray(relationSet.relations)) {
        throw new Error("Передан некорректный набор взаимосвязей психологических особенностей.");
    }
    if (!Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureId)) {
        throw new Error("Неизвестная психологическая особенность: " + featureId + ".");
    }

    return relationSet.relations
        .filter((relation) => relation.featureA === featureId || relation.featureB === featureId)
        .map((relation) => ({ ...relation }));
}

export function getPersonalityFeatureRelation(
    relationSet: PersonalityFeatureRelationSet,
    featureA: PersonalityFeatureId,
    featureB: PersonalityFeatureId,
): PersonalityFeatureRelation | undefined {
    if (!relationSet || !Array.isArray(relationSet.relations)) {
        throw new Error("Передан некорректный набор взаимосвязей психологических особенностей.");
    }
    if (
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureA) ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureB)
    ) {
        throw new Error("Для поиска указана неизвестная психологическая особенность.");
    }

    const relation = relationSet.relations.find(
        (candidate) =>
            (candidate.featureA === featureA && candidate.featureB === featureB) ||
            (candidate.featureA === featureB && candidate.featureB === featureA),
    );
    return relation ? { ...relation } : undefined;
}

export function createDefaultPersonalityFeatureRelationSet(): PersonalityFeatureRelationSet {
    return createPersonalityFeatureRelationSet(PERSONALITY_FEATURE_RELATIONS);
}
