import {
    createMotivationEventRule,
    createMotivationEventRuleSet,
    getMotivationRulesForEvent,
} from "./motivationEventRules";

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

function makeRule(
    id: string,
    eventType: string,
    motivationId: "family" | "career",
    importanceDelta: number,
    activationEffect: "preserve" | "enable" | "disable" = "preserve",
) {
    return {
        id,
        eventType,
        motivationId,
        importanceDelta,
        activationEffect,
        description: `Правило ${id}.`,
    } as const;
}

console.log("=== ТЕСТЫ ПРАВИЛ ВЛИЯНИЯ ЖИЗНЕННЫХ СОБЫТИЙ ===");

const rule = createMotivationEventRule(
    makeRule("rule-relationship-family", "relationship_started", "family", 10, "enable"),
);
assert(
    rule.id === "rule-relationship-family" &&
    rule.eventType === "relationship_started" &&
    rule.motivationId === "family" &&
    rule.importanceDelta === 10 &&
    rule.activationEffect === "enable",
    "Правило должно сохранять все параметры.",
);
console.log("Создание правила: OK");

const ruleSet = createMotivationEventRuleSet([
    rule,
    createMotivationEventRule(
        makeRule("rule-relationship-career", "relationship_started", "career", -5),
    ),
    createMotivationEventRule(
        makeRule("rule-job-loss-career", "job_lost", "career", -20, "preserve"),
    ),
]);

const relationshipRules = getMotivationRulesForEvent(
    ruleSet,
    "relationship_started",
);
assert(
    relationshipRules.length === 2 &&
    relationshipRules[0].id === "rule-relationship-family" &&
    relationshipRules[1].motivationId === "career",
    "Поиск должен возвращать все правила точного типа события в порядке регистрации.",
);
assert(
    getMotivationRulesForEvent(ruleSet, "unknown_event").length === 0,
    "Для неизвестного типа события должен возвращаться пустой список.",
);
console.log("Набор правил и поиск по типу события: OK");

assertThrows(
    () => createMotivationEventRule(makeRule("", "event", "family", 10)),
    "Пустой ID правила должен отклоняться.",
);
assertThrows(
    () => createMotivationEventRule(makeRule("rule", " ", "family", 10)),
    "Пустой тип события должен отклоняться.",
);
assertThrows(
    () => createMotivationEventRule(makeRule("rule", "event", "unknown" as never, 10)),
    "Неизвестная мотивация должна отклоняться.",
);
assertThrows(
    () => createMotivationEventRule(makeRule("rule", "event", "family", 101)),
    "Изменение важности выше 100 должно отклоняться.",
);
assertThrows(
    () => createMotivationEventRule(makeRule("rule", "event", "family", Number.NaN)),
    "Неконечное изменение важности должно отклоняться.",
);
assertThrows(
    () => createMotivationEventRule({
        ...makeRule("rule", "event", "family", 10),
        activationEffect: "unknown" as never,
    }),
    "Неизвестный эффект активности должен отклоняться.",
);
assertThrows(
    () => createMotivationEventRule({
        ...makeRule("rule", "event", "family", 10),
        description: " ",
    }),
    "Пустое описание должно отклоняться.",
);
console.log("Проверка некорректных правил: OK");

assertThrows(
    () => createMotivationEventRuleSet([
        makeRule("duplicate", "event_a", "family", 10),
        makeRule("duplicate", "event_b", "career", 5),
    ]),
    "ID правил должны быть уникальны внутри набора.",
);
assertThrows(
    () => createMotivationEventRuleSet(null as never),
    "Нельзя создавать набор из некорректного значения.",
);
assertThrows(
    () => getMotivationRulesForEvent(ruleSet, ""),
    "Пустой тип события при поиске должен отклоняться.",
);
console.log("Проверка набора и запросов: OK");

const mutableInput = makeRule("rule-copy", "event_copy", "family", 15);
const copiedRule = createMotivationEventRule(mutableInput);
mutableInput.importanceDelta = 99;
assert(
    copiedRule.importanceDelta === 15,
    "Созданное правило не должно ссылаться на исходный объект.",
);
console.log("Независимость созданного правила: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
