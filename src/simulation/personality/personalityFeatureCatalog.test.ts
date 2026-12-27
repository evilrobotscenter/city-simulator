import {
    getPersonalityFeatureDefinition,
    getPersonalityFeaturesByCategory,
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureCategory,
} from "./personalityFeatureCatalog";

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

console.log("=== ТЕСТЫ КАТАЛОГА ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

const featureIds = Object.keys(PERSONALITY_FEATURE_CATALOG);
assert(featureIds.length === 20, "В каталоге должно быть 20 начальных особенностей.");
console.log("Количество особенностей: OK");

for (const [key, definition] of Object.entries(PERSONALITY_FEATURE_CATALOG)) {
    assert(definition.id === key, `ID особенности "${key}" должен совпадать с ключом.`);
    assert(Boolean(definition.name.trim()), `У "${key}" должно быть название.`);
    assert(Boolean(definition.description.trim()), `У "${key}" должно быть описание.`);
}
console.log("Полнота определений: OK");

const categories: PersonalityFeatureCategory[] = [
    "selfProtection",
    "attachment",
    "selfPerception",
    "emotionalCoping",
    "interpersonalPatterns",
    "controlAndSecurity",
];

for (const category of categories) {
    assert(
        getPersonalityFeaturesByCategory(category).length > 0,
        `Категория "${category}" должна содержать особенности.`,
    );
}
console.log("Наличие особенностей во всех категориях: OK");

const feature = getPersonalityFeatureDefinition("fearOfLoneliness");
assert(
    feature.name === "Страх одиночества",
    "Получение определения по ID должно возвращать нужную особенность.",
);
console.log("Получение определения по ID: OK");

const attachmentFeatures = getPersonalityFeaturesByCategory("attachment");
assert(
    attachmentFeatures.some((item) => item.id === "fearOfLoneliness") &&
        attachmentFeatures.some((item) => item.id === "fearOfAbandonment"),
    "Категория привязанности должна содержать отдельные особенности.",
);
console.log("Распределение по категориям: OK");

assertThrows(
    () => getPersonalityFeatureDefinition("unknown" as never),
    "Неизвестный ID должен приводить к ошибке.",
);
console.log("Проверка неизвестного ID: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
