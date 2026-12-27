import {
    createMotivationConflictRule,
    createMotivationConflictRuleSet,
    getMotivationConflict,
    getMotivationConflicts,
} from "./motivationConflictRules";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(message);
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

console.log("=== ТЕСТЫ ПРАВИЛ КОНФЛИКТОВ МОТИВАЦИЙ ===");

const stabilityAdventure = createMotivationConflictRule({
    id: "stability-adventure",
    motivationA: "stability",
    motivationB: "adventure",
    tension: 65,
    description: "Стремление к предсказуемости может расходиться с поиском перемен.",
});

const careerLeisure = createMotivationConflictRule({
    id: "career-leisure",
    motivationA: "career",
    motivationB: "leisure",
    tension: 35,
    description: "Рабочие амбиции иногда конкурируют со временем для отдыха.",
});

const ruleSet = createMotivationConflictRuleSet([
    stabilityAdventure,
    careerLeisure,
]);

assert(ruleSet.rules.length === 2, "Набор должен содержать оба правила.");
console.log("Создание правил и набора: OK");

const foundForward = getMotivationConflict(ruleSet, "stability", "adventure");
const foundReverse = getMotivationConflict(ruleSet, "adventure", "stability");
assert(foundForward?.id === "stability-adventure", "Правило должно находиться в исходном порядке.");
assert(foundReverse?.id === "stability-adventure", "Порядок мотиваций не должен влиять на поиск.");
assert(getMotivationConflict(ruleSet, "family", "creativity") === undefined, "Для неизвестной пары должно возвращаться undefined.");
console.log("Поиск симметричной пары: OK");

const stabilityConflicts = getMotivationConflicts(ruleSet, "stability");
assert(stabilityConflicts.length === 1, "Должно находиться одно правило для стабильности.");
assert(stabilityConflicts[0].motivationB === "adventure", "Найденное правило должно содержать вторую мотивацию.");
console.log("Получение всех конфликтов мотивации: OK");

const copied = getMotivationConflicts(ruleSet, "stability");
copied[0].description = "Изменённая копия.";
assert(ruleSet.rules[0].description !== "Изменённая копия.", "Результат поиска не должен позволять менять исходный набор.");
console.log("Защита исходного набора от мутаций: OK");

assertThrows(
    () => createMotivationConflictRule({
        id: "same-motivation",
        motivationA: "family",
        motivationB: "family",
        tension: 50,
        description: "Некорректная пара.",
    }),
    "Одна мотивация не может конфликтовать сама с собой.",
);

assertThrows(
    () => createMotivationConflictRule({
        id: "invalid-tension",
        motivationA: "stability",
        motivationB: "adventure",
        tension: 101,
        description: "Некорректная сила.",
    }),
    "Сила конфликта выше 100 должна отклоняться.",
);

assertThrows(
    () => createMotivationConflictRuleSet([
        stabilityAdventure,
        {
            ...stabilityAdventure,
            id: "reversed-duplicate",
            motivationA: "adventure",
            motivationB: "stability",
        },
    ]),
    "Повторная пара в обратном порядке должна отклоняться.",
);

assertThrows(
    () => createMotivationConflictRuleSet([
        stabilityAdventure,
        { ...careerLeisure, id: stabilityAdventure.id },
    ]),
    "Повторный ID правила должен отклоняться.",
);
console.log("Проверка некорректных и повторяющихся правил: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
