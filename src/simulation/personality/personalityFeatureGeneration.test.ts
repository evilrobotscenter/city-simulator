import {
    generateIndividualPersonalityFeatureProfile,
    generatePersonalityFeatureValues,
} from "./personalityFeatureGeneration";
import { PERSONALITY_FEATURE_CATALOG } from "./personalityFeatureCatalog";
import { createPersonalityFeatureRelationSet } from "./personalityFeatureRelations";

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

console.log("=== ТЕСТЫ ГЕНЕРАЦИИ ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

const first = generatePersonalityFeatureValues("npc-feature-generation-001");
const second = generatePersonalityFeatureValues("npc-feature-generation-001");
const featureIds = Object.keys(PERSONALITY_FEATURE_CATALOG);

assert(
    featureIds.every((id) => first[id as keyof typeof first] === second[id as keyof typeof second]),
    "Одинаковый seed должен создавать одинаковый профиль.",
);
console.log("Детерминированность профиля: OK");

assert(
    featureIds.length === Object.keys(first).length,
    "Генератор должен создавать все особенности из каталога.",
);
console.log("Полнота профиля: OK");

assert(
    Object.values(first).every(
        (value) => Number.isFinite(value) && value >= 0 && value <= 100,
    ),
    "Все значения должны находиться в диапазоне 0–100.",
);
console.log("Диапазон значений: OK");

const different = generatePersonalityFeatureValues("npc-feature-generation-002");
assert(
    featureIds.some((id) => first[id as keyof typeof first] !== different[id as keyof typeof different]),
    "Разные seed должны создавать разные профили.",
);
console.log("Различие профилей: OK");

const profile = generateIndividualPersonalityFeatureProfile({
    characterId: "npc-feature-generated-001",
    createdAtMinute: 240,
    seed: "npc-feature-generated-001",
});
assert(profile.characterId === "npc-feature-generated-001", "ID персонажа должен сохраняться.");
assert(profile.createdAtMinute === 240, "Время создания должно сохраняться.");
assert(profile.lastUpdatedMinute === 240, "Время последнего обновления должно совпадать с созданием.");
assert(
    Object.keys(profile.features).length === featureIds.length,
    "Индивидуальный профиль должен содержать все особенности.",
);
console.log("Создание индивидуального профиля: OK");

const emptyRelations = createPersonalityFeatureRelationSet([]);
const withoutRelations = generatePersonalityFeatureValues("same-seed-no-feature-relations", emptyRelations);
const withoutRelationsAgain = generatePersonalityFeatureValues("same-seed-no-feature-relations", emptyRelations);
assert(
    featureIds.every(
        (id) =>
            withoutRelations[id as keyof typeof withoutRelations] ===
            withoutRelationsAgain[id as keyof typeof withoutRelationsAgain],
    ),
    "Пользовательский пустой набор связей должен поддерживать детерминированность.",
);
console.log("Пользовательский набор связей: OK");

assertThrows(
    () => generatePersonalityFeatureValues("invalid-relations", null as never),
    "Некорректный набор связей должен отклоняться.",
);
assertThrows(
    () => generatePersonalityFeatureValues("invalid-custom-relation", {
        relations: [{
            id: "invalid",
            featureA: "notAFeature",
            featureB: "holdsGrudges",
            kind: "positiveTendency",
            strength: 50,
            description: "Некорректная связь.",
        }],
    } as never),
    "Неизвестные особенности в пользовательских связях должны отклоняться.",
);
assertThrows(
    () => generateIndividualPersonalityFeatureProfile({
        characterId: "",
        createdAtMinute: 0,
        seed: "invalid-character",
    }),
    "Некорректный ID персонажа должен отклоняться.",
);
console.log("Проверка входных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
