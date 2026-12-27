import {
    PERSONALITY_TRAIT_CATALOG,
    type PersonalityTraitId,
} from "./personalityCatalog";

/**
 * Тип мягкой взаимосвязи между двумя чертами личности.
 *
 * Связи описывают возможные тенденции, а не обязательные зависимости:
 * они не изменяют значения черт и не запрещают любые сочетания.
 */
export type PersonalityTraitRelationKind =
    | "positiveTendency"
    | "inverseTendency"
    | "potentialTension";

export interface PersonalityTraitRelation {
    id: string;
    traitA: PersonalityTraitId;
    traitB: PersonalityTraitId;
    kind: PersonalityTraitRelationKind;

    /** Сила предполагаемой взаимосвязи: 0–100. */
    strength: number;

    /** Объяснение связи и её возможных проявлений. */
    description: string;
}

export type PersonalityTraitRelationInput = PersonalityTraitRelation;

export interface PersonalityTraitRelationSet {
    relations: ReadonlyArray<PersonalityTraitRelation>;
}

/**
 * Начальный набор мягких психологических взаимосвязей.
 *
 * Это игровые ориентиры для будущей генерации, а не универсальные
 * психологические законы. Любая пара черт может встретиться у NPC
 * независимо от наличия связи в этом каталоге.
 */
export const PERSONALITY_TRAIT_RELATIONS: readonly PersonalityTraitRelationInput[] = [
    {
        id: "curiosity-openness",
        traitA: "curiosity",
        traitB: "opennessToExperience",
        kind: "positiveTendency",
        strength: 45,
        description: "Интерес к вопросам и исследованию часто сочетается с готовностью пробовать новое.",
    },
    {
        id: "empathy-warmth",
        traitA: "empathy",
        traitB: "warmth",
        kind: "positiveTendency",
        strength: 40,
        description: "Понимание чужих переживаний может сопровождаться тёплым отношением, но не гарантирует его.",
    },
    {
        id: "conscientiousness-organization",
        traitA: "conscientiousness",
        traitB: "organization",
        kind: "positiveTendency",
        strength: 55,
        description: "Ответственное отношение к обязанностям нередко сочетается с привычкой организовывать дела.",
    },
    {
        id: "self-discipline-self-control",
        traitA: "selfDiscipline",
        traitB: "selfControl",
        kind: "positiveTendency",
        strength: 50,
        description: "Умение придерживаться намерений может поддерживать способность сдерживать непосредственные импульсы.",
    },
    {
        id: "impulsivity-self-control",
        traitA: "impulsivity",
        traitB: "selfControl",
        kind: "inverseTendency",
        strength: 55,
        description: "Импульсивность и самоконтроль часто тянут поведение в разные стороны, но могут сосуществовать.",
    },
    {
        id: "sociability-personal-space",
        traitA: "sociability",
        traitB: "needForPersonalSpace",
        kind: "potentialTension",
        strength: 35,
        description: "Желание часто общаться может конфликтовать с потребностью в уединении и личном времени.",
    },
];

function validateRelation(input: PersonalityTraitRelationInput): void {
    if (!input || typeof input !== "object") {
        throw new Error("Передано некорректное описание связи черт характера.");
    }

    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У связи черт характера должен быть непустой ID.");
    }

    for (const [label, traitId] of [
        ["первая", input.traitA],
        ["вторая", input.traitB],
    ] as const) {
        if (
            typeof traitId !== "string" ||
            !Object.prototype.hasOwnProperty.call(PERSONALITY_TRAIT_CATALOG, traitId)
        ) {
            throw new Error(`Неизвестная ${label}я черта характера: "${traitId}".`);
        }
    }

    if (input.traitA === input.traitB) {
        throw new Error("Связь должна объединять две разные черты характера.");
    }

    if (
        input.kind !== "positiveTendency" &&
        input.kind !== "inverseTendency" &&
        input.kind !== "potentialTension"
    ) {
        throw new Error("Указан неизвестный тип взаимосвязи черт характера.");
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

/** Создаёт проверенную копию взаимосвязи. */
export function createPersonalityTraitRelation(
    input: PersonalityTraitRelationInput,
): PersonalityTraitRelation {
    validateRelation(input);

    return {
        ...input,
        id: input.id.trim(),
        description: input.description.trim(),
    };
}

/**
 * Создаёт набор взаимосвязей.
 *
 * Пара черт считается симметричной. Для одной пары допускается только
 * одно правило, независимо от порядка traitA и traitB.
 */
export function createPersonalityTraitRelationSet(
    relations: readonly PersonalityTraitRelationInput[],
): PersonalityTraitRelationSet {
    if (!Array.isArray(relations)) {
        throw new Error("Набор взаимосвязей должен быть массивом.");
    }

    const ids = new Set<string>();
    const pairs = new Set<string>();
    const validatedRelations: PersonalityTraitRelation[] = [];

    for (const input of relations) {
        const relation = createPersonalityTraitRelation(input);

        if (ids.has(relation.id)) {
            throw new Error(`ID взаимосвязи "${relation.id}" повторяется.`);
        }

        const pair = [relation.traitA, relation.traitB].sort().join("|");

        if (pairs.has(pair)) {
            throw new Error(
                `Для пары черт "${relation.traitA}" и "${relation.traitB}" уже существует взаимосвязь.`,
            );
        }

        ids.add(relation.id);
        pairs.add(pair);
        validatedRelations.push(relation);
    }

    return { relations: validatedRelations };
}

/** Возвращает все взаимосвязи, в которых участвует указанная черта. */
export function getPersonalityTraitRelations(
    relationSet: PersonalityTraitRelationSet,
    traitId: PersonalityTraitId,
): PersonalityTraitRelation[] {
    if (!relationSet || !Array.isArray(relationSet.relations)) {
        throw new Error("Передан некорректный набор взаимосвязей черт характера.");
    }

    if (!Object.prototype.hasOwnProperty.call(PERSONALITY_TRAIT_CATALOG, traitId)) {
        throw new Error(`Неизвестная черта характера: "${traitId}".`);
    }

    return relationSet.relations
        .filter(
            (relation) =>
                relation.traitA === traitId || relation.traitB === traitId,
        )
        .map((relation) => ({ ...relation }));
}

/** Ищет взаимосвязь пары независимо от порядка идентификаторов. */
export function getPersonalityTraitRelation(
    relationSet: PersonalityTraitRelationSet,
    traitA: PersonalityTraitId,
    traitB: PersonalityTraitId,
): PersonalityTraitRelation | undefined {
    if (!relationSet || !Array.isArray(relationSet.relations)) {
        throw new Error("Передан некорректный набор взаимосвязей черт характера.");
    }

    if (
        !Object.prototype.hasOwnProperty.call(PERSONALITY_TRAIT_CATALOG, traitA) ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_TRAIT_CATALOG, traitB)
    ) {
        throw new Error("Для поиска указана неизвестная черта характера.");
    }

    const relation = relationSet.relations.find(
        (candidate) =>
            (candidate.traitA === traitA && candidate.traitB === traitB) ||
            (candidate.traitA === traitB && candidate.traitB === traitA),
    );

    return relation ? { ...relation } : undefined;
}

/** Возвращает проверенный набор связей, используемый по умолчанию. */
export function createDefaultPersonalityTraitRelationSet(): PersonalityTraitRelationSet {
    return createPersonalityTraitRelationSet(PERSONALITY_TRAIT_RELATIONS);
}
