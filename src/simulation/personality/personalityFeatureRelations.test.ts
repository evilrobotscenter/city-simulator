import {
    createDefaultPersonalityFeatureRelationSet,
    createPersonalityFeatureRelation,
    createPersonalityFeatureRelationSet,
    getPersonalityFeatureRelation,
    getPersonalityFeatureRelations,
    PERSONALITY_FEATURE_RELATIONS,
} from "./personalityFeatureRelations";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error("ТЕСТ НЕ ПРОЙДЕН: " + message);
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

console.log("=== ТЕСТЫ ВЗАИМОСВЯЗЕЙ ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

const relationSet = createDefaultPersonalityFeatureRelationSet();
assert(
    relationSet.relations.length === PERSONALITY_FEATURE_RELATIONS.length &&
        relationSet.relations.length > 0,
    "Набор по умолчанию должен содержать все связи каталога.",
);
console.log("Создание набора по умолчанию: OK");

const forward = getPersonalityFeatureRelation(
    relationSet,
    "fearOfAbandonment",
    "seeksReassurance",
);
const reverse = getPersonalityFeatureRelation(
    relationSet,
    "seeksReassurance",
    "fearOfAbandonment",
);
assert(forward?.id === "abandonment-reassurance", "Связь должна находиться в исходном порядке.");
assert(reverse?.id === "abandonment-reassurance", "Порядок особенностей не должен влиять на поиск.");
assert(
    getPersonalityFeatureRelation(relationSet, "fearOfLoneliness", "idealizesOthers") === undefined,
    "Для отсутствующей связи должно возвращаться undefined.",
);
console.log("Поиск симметричной связи: OK");

const guardednessRelations = getPersonalityFeatureRelations(relationSet, "emotionalGuardedness");
assert(guardednessRelations.length === 2, "Должны возвращаться все связи указанной особенности.");
console.log("Поиск связей одной особенности: OK");

const copied = getPersonalityFeatureRelations(relationSet, "fearOfAbandonment");
copied[0].description = "Изменённая копия.";
assert(
    relationSet.relations.every((relation) => relation.description !== "Изменённая копия."),
    "Результат поиска не должен изменять исходный набор.",
);
console.log("Защита набора от мутаций: OK");

const tension = createPersonalityFeatureRelation({
    id: "guardedness-reassurance-test",
    featureA: "emotionalGuardedness",
    featureB: "seeksReassurance",
    kind: "potentialTension",
    strength: 45,
    description: "Тестовое внутреннее напряжение.",
});
assert(
    tension.kind === "potentialTension" && tension.strength === 45,
    "Создание отдельной проверенной связи должно сохранять её параметры.",
);
console.log("Создание отдельной связи: OK");

assertThrows(
    () => createPersonalityFeatureRelation({
        id: "same-feature",
        featureA: "rumination",
        featureB: "rumination",
        kind: "positiveTendency",
        strength: 50,
        description: "Некорректная связь.",
    }),
    "Особенность не может быть связана сама с собой.",
);
assertThrows(
    () => createPersonalityFeatureRelation({
        id: "invalid-strength",
        featureA: "rumination",
        featureB: "holdsGrudges",
        kind: "positiveTendency",
        strength: 101,
        description: "Некорректная сила.",
    }),
    "Сила выше 100 должна отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureRelation({
        id: "invalid-kind",
        featureA: "rumination",
        featureB: "holdsGrudges",
        kind: "unknown" as "positiveTendency",
        strength: 50,
        description: "Некорректный тип.",
    }),
    "Неизвестный тип связи должен отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureRelationSet([
        PERSONALITY_FEATURE_RELATIONS[0],
        {
            ...PERSONALITY_FEATURE_RELATIONS[0],
            id: "reversed-duplicate",
            featureA: PERSONALITY_FEATURE_RELATIONS[0].featureB,
            featureB: PERSONALITY_FEATURE_RELATIONS[0].featureA,
        },
    ]),
    "Повторная пара в обратном порядке должна отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureRelationSet([
        PERSONALITY_FEATURE_RELATIONS[0],
        {
            ...PERSONALITY_FEATURE_RELATIONS[1],
            id: PERSONALITY_FEATURE_RELATIONS[0].id,
        },
    ]),
    "Повторный ID связи должен отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureRelation({
        id: "unknown-feature",
        featureA: "notAFeature" as never,
        featureB: "holdsGrudges",
        kind: "positiveTendency",
        strength: 50,
        description: "Неизвестная особенность.",
    }),
    "Неизвестный ID особенности должен отклоняться.",
);
console.log("Проверка некорректных и повторяющихся связей: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
