import {
    createDefaultPersonalityTraitRelationSet,
    createPersonalityTraitRelation,
    createPersonalityTraitRelationSet,
    getPersonalityTraitRelation,
    getPersonalityTraitRelations,
    PERSONALITY_TRAIT_RELATIONS,
} from "./personalityTraitRelations";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(action: () => void, message: string): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ВЗАИМОСВЯЗЕЙ ЧЕРТ ХАРАКТЕРА ===");

const relationSet = createDefaultPersonalityTraitRelationSet();

assert(
    relationSet.relations.length === PERSONALITY_TRAIT_RELATIONS.length &&
        relationSet.relations.length > 0,
    "Набор по умолчанию должен содержать все связи каталога.",
);
console.log("Создание набора по умолчанию: OK");

const forward = getPersonalityTraitRelation(
    relationSet,
    "curiosity",
    "opennessToExperience",
);
const reverse = getPersonalityTraitRelation(
    relationSet,
    "opennessToExperience",
    "curiosity",
);

assert(forward?.id === "curiosity-openness", "Связь должна находиться в исходном порядке.");
assert(reverse?.id === "curiosity-openness", "Порядок черт не должен влиять на поиск.");
assert(
    getPersonalityTraitRelation(relationSet, "empathy", "riskTolerance") === undefined,
    "Для отсутствующей связи должно возвращаться undefined.",
);
console.log("Поиск симметричной связи: OK");

const sociabilityRelations = getPersonalityTraitRelations(
    relationSet,
    "sociability",
);
assert(
    sociabilityRelations.length === 1 &&
        sociabilityRelations[0].traitB === "needForPersonalSpace",
    "Должны возвращаться все связи указанной черты.",
);
console.log("Поиск связей одной черты: OK");

const copied = getPersonalityTraitRelations(relationSet, "curiosity");
copied[0].description = "Изменённая копия.";
assert(
    relationSet.relations[0].description !== "Изменённая копия.",
    "Результат поиска не должен изменять исходный набор.",
);
console.log("Защита набора от мутаций: OK");

const inverse = createPersonalityTraitRelation({
    id: "impulsivity-control-test",
    traitA: "impulsivity",
    traitB: "selfControl",
    kind: "inverseTendency",
    strength: 55,
    description: "Тестовая обратная тенденция.",
});
assert(
    inverse.kind === "inverseTendency" && inverse.strength === 55,
    "Создание отдельной проверенной связи должно сохранять её параметры.",
);
console.log("Создание отдельной связи: OK");

assertThrows(
    () => createPersonalityTraitRelation({
        id: "same-trait",
        traitA: "empathy",
        traitB: "empathy",
        kind: "positiveTendency",
        strength: 50,
        description: "Некорректная связь.",
    }),
    "Черта не может быть связана сама с собой.",
);

assertThrows(
    () => createPersonalityTraitRelation({
        id: "invalid-strength",
        traitA: "empathy",
        traitB: "warmth",
        kind: "positiveTendency",
        strength: 101,
        description: "Некорректная сила.",
    }),
    "Сила выше 100 должна отклоняться.",
);

assertThrows(
    () => createPersonalityTraitRelation({
        id: "invalid-kind",
        traitA: "empathy",
        traitB: "warmth",
        kind: "unknown" as "positiveTendency",
        strength: 50,
        description: "Некорректный тип.",
    }),
    "Неизвестный тип связи должен отклоняться.",
);

assertThrows(
    () => createPersonalityTraitRelationSet([
        PERSONALITY_TRAIT_RELATIONS[0],
        {
            ...PERSONALITY_TRAIT_RELATIONS[0],
            id: "reversed-duplicate",
            traitA: PERSONALITY_TRAIT_RELATIONS[0].traitB,
            traitB: PERSONALITY_TRAIT_RELATIONS[0].traitA,
        },
    ]),
    "Повторная пара в обратном порядке должна отклоняться.",
);

assertThrows(
    () => createPersonalityTraitRelationSet([
        PERSONALITY_TRAIT_RELATIONS[0],
        {
            ...PERSONALITY_TRAIT_RELATIONS[1],
            id: PERSONALITY_TRAIT_RELATIONS[0].id,
        },
    ]),
    "Повторный ID связи должен отклоняться.",
);
console.log("Проверка некорректных и повторяющихся связей: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
