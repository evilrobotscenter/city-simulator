import {
    createPersonalityFeatureEventRule,
    createPersonalityFeatureEventRuleSet,
    getPersonalityFeatureEventRules,
} from "./personalityFeatureEventRules";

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

console.log("=== ТЕСТЫ ПРАВИЛ ВЛИЯНИЯ ЖИЗНЕННЫХ СОБЫТИЙ НА ПСИХОЛОГИЧЕСКИЕ ОСОБЕННОСТИ ===");

const rules = createPersonalityFeatureEventRuleSet([
    {
        id: "crisis-rumination",
        eventType: "life_crisis",
        featureId: "rumination",
        valueDelta: 4,
        description: "Тестовое правило: кризис может усилить склонность долго обдумывать произошедшее.",
    },
    {
        id: "crisis-emotional-guardedness",
        eventType: "life_crisis",
        featureId: "emotionalGuardedness",
        valueDelta: 3,
        description: "Тестовое правило для второй особенности.",
    },
    {
        id: "reconciliation-grudges",
        eventType: "reconciliation",
        featureId: "holdsGrudges",
        valueDelta: -2,
        description: "Тестовое правило: примирение может ослабить длительное удерживание обиды.",
    },
]);

assert(rules.rules.length === 3, "Набор должен сохранять все корректные правила.");
console.log("Создание набора правил: OK");

const crisisRules = getPersonalityFeatureEventRules(rules, "life_crisis");
assert(crisisRules.length === 2, "По типу события должны возвращаться все его правила.");
assert(
    crisisRules.every((rule) => rule.eventType === "life_crisis"),
    "Поиск не должен возвращать правила других событий.",
);
console.log("Поиск правил по событию: OK");

const emptyRules = createPersonalityFeatureEventRuleSet([]);
assert(emptyRules.rules.length === 0, "Допускается пустой набор правил.");
console.log("Пустой набор правил: OK");

const copied = getPersonalityFeatureEventRules(rules, "life_crisis");
copied[0].description = "Изменённая копия.";
assert(
    rules.rules.every((rule) => rule.description !== "Изменённая копия."),
    "Результат поиска не должен изменять исходный набор.",
);
console.log("Защита набора от мутаций: OK");

assertThrows(
    () => createPersonalityFeatureEventRule({
        id: "",
        eventType: "life_crisis",
        featureId: "rumination",
        valueDelta: 1,
        description: "Некорректный ID.",
    }),
    "Пустой ID правила должен отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventRule({
        id: "unknown-event",
        eventType: "unknown_event" as never,
        featureId: "rumination",
        valueDelta: 1,
        description: "Неизвестное событие.",
    }),
    "Неизвестный тип события должен отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventRule({
        id: "unknown-feature",
        eventType: "life_crisis",
        featureId: "unknown_feature" as never,
        valueDelta: 1,
        description: "Неизвестная особенность.",
    }),
    "Неизвестная особенность должна отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventRule({
        id: "invalid-delta",
        eventType: "life_crisis",
        featureId: "rumination",
        valueDelta: 101,
        description: "Слишком большое изменение.",
    }),
    "Изменение за пределами диапазона должно отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventRuleSet([
        {
            id: "duplicate",
            eventType: "life_crisis",
            featureId: "rumination",
            valueDelta: 1,
            description: "Первое правило.",
        },
        {
            id: "duplicate",
            eventType: "life_crisis",
            featureId: "holdsGrudges",
            valueDelta: 1,
            description: "Второе правило.",
        },
    ]),
    "Повторяющиеся ID правил должны отклоняться.",
);
console.log("Проверка некорректных правил: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
