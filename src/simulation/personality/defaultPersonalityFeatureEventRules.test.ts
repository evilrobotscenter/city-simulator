import {
    DEFAULT_PERSONALITY_FEATURE_EVENT_RULE_SET,
    getDefaultPersonalityFeatureEventRules,
} from "./defaultPersonalityFeatureEventRules";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error("ТЕСТ НЕ ПРОЙДЕН: " + message);
    }
}

console.log("=== ТЕСТЫ СТАНДАРТНЫХ ПРАВИЛ ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

const allRules = DEFAULT_PERSONALITY_FEATURE_EVENT_RULE_SET.rules;
assert(allRules.length >= 20, "Стартовый каталог должен содержать разнообразный набор правил.");
console.log("Наличие стартового набора правил: OK");

const ids = allRules.map((rule) => rule.id);
assert(new Set(ids).size === ids.length, "ID всех стандартных правил должны быть уникальными.");
console.log("Уникальность ID: OK");

assert(
    allRules.every((rule) => Math.abs(rule.valueDelta) <= 3),
    "Стандартные правила должны использовать небольшие изменения выраженности.",
);
console.log("Ограниченная сила изменений: OK");

const bereavementRules = getDefaultPersonalityFeatureEventRules("family_member_died");
assert(bereavementRules.length === 3, "Для утраты должны находиться три подходящих правила.");
assert(
    bereavementRules.every((rule) => rule.eventType === "family_member_died"),
    "Поиск должен возвращать только правила запрошенного события.",
);
console.log("Поиск по типу события: OK");

const unknownForThisCatalog = getDefaultPersonalityFeatureEventRules("retirement");
assert(
    unknownForThisCatalog.length === 0,
    "Для событий без стандартных правил должен возвращаться пустой массив.",
);
console.log("События без готовых правил: OK");

const copiedRules = getDefaultPersonalityFeatureEventRules("life_crisis");
copiedRules[0].description = "Изменение копии.";
assert(
    !allRules.some((rule) => rule.description === "Изменение копии."),
    "Полученные правила не должны позволять менять исходный каталог.",
);
console.log("Защита каталога от внешней мутации: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
