import {
    generateIndividualPersonalityProfile,
    generatePersonalityTraitValues,
} from "./personalityTraitGeneration";
import { PERSONALITY_TRAIT_CATALOG } from "./personalityCatalog";
import { createPersonalityTraitRelationSet } from "./personalityTraitRelations";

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

console.log("=== ТЕСТЫ ГЕНЕРАЦИИ ЧЕРТ ЛИЧНОСТИ ===");

const first = generatePersonalityTraitValues("npc-generation-001");
const second = generatePersonalityTraitValues("npc-generation-001");

assert(
    Object.keys(PERSONALITY_TRAIT_CATALOG).every(
        (traitId) => first[traitId as keyof typeof first] === second[traitId as keyof typeof second],
    ),
    "Одинаковый seed должен создавать одинаковый профиль.",
);
console.log("Детерминированность профиля: OK");

assert(
    Object.keys(PERSONALITY_TRAIT_CATALOG).length === Object.keys(first).length,
    "Генератор должен создавать все черты из каталога.",
);
console.log("Полнота профиля: OK");

assert(
    Object.values(first).every(
        (value) => Number.isFinite(value) && value >= 0 && value <= 100,
    ),
    "Все значения должны находиться в диапазоне 0–100.",
);
console.log("Диапазон значений: OK");

const different = generatePersonalityTraitValues("npc-generation-002");
assert(
    Object.keys(PERSONALITY_TRAIT_CATALOG).some(
        (traitId) => first[traitId as keyof typeof first] !== different[traitId as keyof typeof different],
    ),
    "Разные seed должны создавать разные профили.",
);
console.log("Различие профилей: OK");

const profile = generateIndividualPersonalityProfile({
    characterId: "npc-generated-001",
    createdAtMinute: 120,
    seed: "npc-generated-001",
});

assert(profile.characterId === "npc-generated-001", "ID персонажа должен сохраняться.");
assert(profile.createdAtMinute === 120, "Время создания должно сохраняться.");
assert(profile.lastUpdatedMinute === 120, "Время последнего обновления должно совпадать с созданием.");
assert(
    Object.keys(profile.traits).length === Object.keys(PERSONALITY_TRAIT_CATALOG).length,
    "Сформированный профиль должен содержать все черты.",
);
console.log("Создание индивидуального профиля: OK");

const emptyRelations = createPersonalityTraitRelationSet([]);
const withoutRelations = generatePersonalityTraitValues(
    "same-seed-no-relations",
    emptyRelations,
);
const withoutRelationsAgain = generatePersonalityTraitValues(
    "same-seed-no-relations",
    emptyRelations,
);
assert(
    Object.keys(withoutRelations).every(
        (traitId) =>
            withoutRelations[traitId as keyof typeof withoutRelations] ===
            withoutRelationsAgain[traitId as keyof typeof withoutRelationsAgain],
    ),
    "Генерация с пользовательским пустым набором связей должна быть детерминированной.",
);
console.log("Пользовательский набор связей: OK");

assertThrows(
    () => generatePersonalityTraitValues("invalid-relations", null as never),
    "Некорректный набор связей должен отклоняться.",
);
console.log("Проверка входных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
