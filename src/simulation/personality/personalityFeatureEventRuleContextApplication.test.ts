import {
    applyContextualPersonalityFeatureEventRule,
    type PersonalityFeatureEventContextResponse,
} from "./personalityFeatureEventRuleContextApplication";
import type { PersonalityFeatureEventRule } from "./personalityFeatureEventRules";
import type { PersonalityFeatureEventContext } from "./personalityFeatureEventContext";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(message);
    }
}

function expectError(action: () => unknown, message: string): void {
    let thrown = false;
    try {
        action();
    } catch {
        thrown = true;
    }
    assert(thrown, message);
}

const rule: PersonalityFeatureEventRule = {
    id: "loss-increases-guardedness",
    eventType: "family_member_died",
    featureId: "emotionalGuardedness",
    valueDelta: 3,
    description: "Потеря близкого может усилить эмоциональную закрытость.",
};

const context: PersonalityFeatureEventContext = {
    eventId: "event-context-1",
    characterId: "npc-context-1",
    personalImpact: 90,
    emotionalIntensity: 85,
    unexpectedness: 70,
    experienceResonance: 60,
    relationshipSignificance: 95,
    perceivedValence: -90,
};

const response: PersonalityFeatureEventContextResponse = {
    minimumSalience: 10,
    sensitivity: 1,
    valenceMode: "negative",
};

console.log("=== ТЕСТЫ КОНТЕКСТНОГО ПРИМЕНЕНИЯ ПРАВИЛ ===");

const strong = applyContextualPersonalityFeatureEventRule({
    rule,
    context,
    response,
});
assert(strong.adjustedDelta > 0 && strong.adjustedDelta < rule.valueDelta,
    "Высокая значимость должна усиливать применение относительно слабого контекста, не превышая базовое изменение.");
assert(strong.contextMultiplier > 0, "Контекстный коэффициент должен быть положительным.");
console.log("Контекстное масштабирование силы правила: OK");

const weak = applyContextualPersonalityFeatureEventRule({
    rule,
    context: {
        ...context,
        personalImpact: 5,
        emotionalIntensity: 5,
        unexpectedness: 5,
        experienceResonance: 5,
        relationshipSignificance: 5,
    },
    response,
});
assert(weak.adjustedDelta === 0, "Слабый контекст ниже порога не должен запускать правило.");
assert(weak.skippedReason === "belowMinimumSalience", "Должна быть указана причина пропуска.");
console.log("Порог минимальной значимости: OK");

const mismatch = applyContextualPersonalityFeatureEventRule({
    rule,
    context: { ...context, perceivedValence: 80 },
    response,
});
assert(mismatch.adjustedDelta === 0, "Правило для негативного восприятия не должно срабатывать на позитивном событии.");
assert(mismatch.skippedReason === "valenceMismatch", "Должна быть указана несовместимость валентности.");
console.log("Явное ограничение по эмоциональной валентности: OK");

const anyValence = applyContextualPersonalityFeatureEventRule({
    rule,
    context: { ...context, perceivedValence: 80 },
    response: { ...response, valenceMode: "any" },
});
assert(anyValence.adjustedDelta > 0,
    "При режиме any направление изменения должно определяться правилом, а не знаком валентности.");
console.log("Валентность не меняет направление правила: OK");

const zeroSensitivity = applyContextualPersonalityFeatureEventRule({
    rule,
    context,
    response: { ...response, sensitivity: 0 },
});
assert(zeroSensitivity.adjustedDelta === 0, "Нулевая чувствительность должна давать нулевое изменение.");
console.log("Индивидуальная чувствительность правила: OK");

expectError(() => applyContextualPersonalityFeatureEventRule({
    rule,
    context,
    response: { ...response, sensitivity: 3 },
}), "Недопустимая чувствительность должна отклоняться.");
expectError(() => applyContextualPersonalityFeatureEventRule({
    rule,
    context,
    response: { ...response, minimumSalience: 100 },
}), "Недопустимый порог значимости должен отклоняться.");
console.log("Проверка некорректных настроек: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
