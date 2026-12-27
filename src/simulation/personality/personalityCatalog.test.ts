import {
    getPersonalityTraitDefinition,
    getPersonalityTraitsByCategory,
    PERSONALITY_TRAIT_CATALOG,
    type PersonalityTraitCategory,
} from "./personalityCatalog";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ КАТАЛОГА ЧЕРТ ХАРАКТЕРА ===");

const definitions = Object.values(PERSONALITY_TRAIT_CATALOG);
const ids = Object.keys(PERSONALITY_TRAIT_CATALOG);

assert(
    definitions.length === 38 && ids.length === 38,
    "Каталог должен содержать все 38 определённых черт характера.",
);
console.log("Количество черт характера: OK");

for (const [key, definition] of Object.entries(PERSONALITY_TRAIT_CATALOG)) {
    assert(
        key === definition.id,
        `Ключ каталога должен совпадать с id черты: ${key}.`,
    );
    assert(
        definition.name.trim().length > 0 &&
            definition.description.trim().length > 0,
        `У черты ${key} должны быть название и описание.`,
    );
    assert(
        definition.lowPole.trim().length > 0 &&
            definition.highPole.trim().length > 0,
        `У черты ${key} должны быть описаны оба полюса.`,
    );
}
console.log("Поля и описание полюсов: OK");

const categories: PersonalityTraitCategory[] = [
    "temperament",
    "social",
    "emotional",
    "cognitive",
    "selfRegulation",
    "interpersonal",
];

for (const category of categories) {
    assert(
        getPersonalityTraitsByCategory(category).length > 0,
        `Категория ${category} должна содержать хотя бы одну черту.`,
    );
}
console.log("Наличие черт во всех категориях: OK");

assert(
    getPersonalityTraitDefinition("empathy") ===
        PERSONALITY_TRAIT_CATALOG.empathy,
    "Получение определения по ID должно возвращать запись каталога.",
);
console.log("Получение определения по ID: OK");

assert(
    getPersonalityTraitDefinition("sociability").category === "temperament" &&
        getPersonalityTraitDefinition("forgiveness").category ===
            "interpersonal",
    "Черты должны находиться в соответствующих категориях.",
);
console.log("Распределение черт по категориям: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
