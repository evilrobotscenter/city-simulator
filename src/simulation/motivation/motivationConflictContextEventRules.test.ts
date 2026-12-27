import {
    createMotivationConflictContextEventRule,
    createMotivationConflictContextEventRuleSet,
    getMotivationConflictContextRulesForEvent,
} from "./motivationConflictContextEventRules";

function assert(condition: boolean, message: string): asserts condition {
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

function makeFactor(id: string, impact: number) {
    return {
        id,
        conflictRuleId: "career-family",
        impact,
        description: `Обстоятельство ${id}.`,
    };
}

console.log("=== ТЕСТЫ ПРАВИЛ ИЗМЕНЕНИЯ ОБСТОЯТЕЛЬСТВ ПО СОБЫТИЯМ ===");

const addRule = createMotivationConflictContextEventRule({
    id: "rule-add-overtime",
    eventType: "overtime_started",
    effect: "add",
    factor: makeFactor("overtime", 30),
    description: "Начало переработок усиливает конфликт карьеры и семьи.",
});
assert(
    addRule.effect === "add" &&
    addRule.factor.id === "overtime" &&
    addRule.factor.impact === 30,
    "Правило добавления должно содержать проверенный фактор.",
);
console.log("Создание правила добавления: OK");

const updateRule = createMotivationConflictContextEventRule({
    id: "rule-update-overtime",
    eventType: "overtime_intensified",
    effect: "update",
    factor: makeFactor("overtime", 55),
    description: "Усиление переработок повышает давление.",
});
assert(
    updateRule.effect === "update" &&
    updateRule.factor.impact === 55,
    "Правило обновления должно содержать новые данные фактора.",
);

const removeRule = createMotivationConflictContextEventRule({
    id: "rule-remove-overtime",
    eventType: "vacation_started",
    effect: "remove",
    factorId: "overtime",
    description: "Отпуск прекращает действие фактора переработок.",
});
assert(
    removeRule.effect === "remove" &&
    removeRule.factorId === "overtime",
    "Правило удаления должно содержать ID удаляемого фактора.",
);
console.log("Создание правил обновления и удаления: OK");

const ruleSet = createMotivationConflictContextEventRuleSet([
    addRule,
    updateRule,
    removeRule,
]);
assert(
    getMotivationConflictContextRulesForEvent(ruleSet, "overtime_started").length === 1 &&
    getMotivationConflictContextRulesForEvent(ruleSet, "vacation_started")[0].id ===
        "rule-remove-overtime" &&
    getMotivationConflictContextRulesForEvent(ruleSet, "unknown_event").length === 0,
    "Поиск должен возвращать правила точного типа события.",
);
console.log("Набор правил и поиск по типу события: OK");

assertThrows(
    () => createMotivationConflictContextEventRule({
        ...addRule,
        id: " ",
    }),
    "Пустой ID правила должен отклоняться.",
);
assertThrows(
    () => createMotivationConflictContextEventRule({
        ...addRule,
        eventType: " ",
    }),
    "Пустой тип события должен отклоняться.",
);
assertThrows(
    () => createMotivationConflictContextEventRule({
        ...addRule,
        factor: makeFactor("bad-impact", 101),
    }),
    "Некорректный фактор должен отклоняться.",
);
assertThrows(
    () => createMotivationConflictContextEventRule({
        ...removeRule,
        factorId: " ",
    }),
    "Пустой ID удаляемого фактора должен отклоняться.",
);
assertThrows(
    () => createMotivationConflictContextEventRule({
        ...addRule,
        effect: "unknown",
    } as never),
    "Неизвестный эффект должен отклоняться.",
);
console.log("Проверка некорректных правил: OK");

assertThrows(
    () => createMotivationConflictContextEventRuleSet([
        addRule,
        { ...addRule, eventType: "another_event" },
    ]),
    "ID правил должны быть уникальны внутри набора.",
);
assertThrows(
    () => createMotivationConflictContextEventRuleSet(null as never),
    "Некорректный набор должен отклоняться.",
);
assertThrows(
    () => getMotivationConflictContextRulesForEvent(ruleSet, ""),
    "Пустой тип события при поиске должен отклоняться.",
);
console.log("Проверка набора и запросов: OK");

const mutableFactor = makeFactor("copy-check", 15);
const copiedRule = createMotivationConflictContextEventRule({
    id: "rule-copy",
    eventType: "copy_event",
    effect: "add",
    factor: mutableFactor,
    description: "Проверка независимости данных.",
});
mutableFactor.impact = 99;
assert(
    copiedRule.effect === "add" && copiedRule.factor.impact === 15,
    "Правило не должно зависеть от исходного объекта фактора.",
);
console.log("Независимость созданных правил: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
