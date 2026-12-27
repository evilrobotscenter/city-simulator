import {
    createPersonalityFeatureEventContext,
    evaluatePersonalityFeatureEventContext,
} from "./personalityFeatureEventContext";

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

console.log("=== ТЕСТЫ КОНТЕКСТА ПСИХОЛОГИЧЕСКОГО ВОСПРИЯТИЯ СОБЫТИЯ ===");

const context = createPersonalityFeatureEventContext({
    eventId: "event-context-1",
    characterId: "npc-context-1",
    personalImpact: 80,
    emotionalIntensity: 70,
    unexpectedness: 60,
    experienceResonance: 50,
    relationshipSignificance: 90,
    perceivedValence: -75,
});
assert(context.eventId === "event-context-1", "Контекст должен сохранять ID события.");
assert(context.characterId === "npc-context-1", "Контекст должен сохранять ID персонажа.");
assert(context.perceivedValence === -75, "Контекст должен сохранять личную оценку результата.");
console.log("Создание и копирование контекста: OK");

const evaluated = evaluatePersonalityFeatureEventContext(context);
assert(
    evaluated.salienceScore === 72.5,
    "Общая значимость должна рассчитываться по весам всех пяти факторов.",
);
assert(evaluated.perceivedValence === -75, "Оценка должна сохранять личную валентность.");
console.log("Взвешенная оценка значимости: OK");

const withoutRelationship = evaluatePersonalityFeatureEventContext({
    eventId: "event-context-2",
    characterId: "npc-context-1",
    personalImpact: 100,
    emotionalIntensity: 100,
    unexpectedness: 100,
    experienceResonance: 100,
    perceivedValence: 100,
});
assert(
    withoutRelationship.salienceScore === 100,
    "Без значимости отношений оставшиеся факторы должны нормализоваться до 100%.",
);
console.log("Контекст без межличностного фактора: OK");

const positive = evaluatePersonalityFeatureEventContext({
    eventId: "event-context-3",
    characterId: "npc-context-1",
    personalImpact: 80,
    emotionalIntensity: 70,
    unexpectedness: 60,
    experienceResonance: 50,
    relationshipSignificance: 90,
    perceivedValence: 75,
});
assert(
    positive.salienceScore === evaluated.salienceScore,
    "Позитивная и негативная оценка не должны менять силу субъективной значимости.",
);
console.log("Разделение значимости и эмоциональной валентности: OK");

assertThrows(
    () => createPersonalityFeatureEventContext({
        eventId: "",
        characterId: "npc",
        personalImpact: 50,
        emotionalIntensity: 50,
        unexpectedness: 50,
        experienceResonance: 50,
        perceivedValence: 0,
    }),
    "Пустой ID события должен отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventContext({
        eventId: "event",
        characterId: "",
        personalImpact: 50,
        emotionalIntensity: 50,
        unexpectedness: 50,
        experienceResonance: 50,
        perceivedValence: 0,
    }),
    "Пустой ID персонажа должен отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventContext({
        eventId: "event",
        characterId: "npc",
        personalImpact: 101,
        emotionalIntensity: 50,
        unexpectedness: 50,
        experienceResonance: 50,
        perceivedValence: 0,
    }),
    "Факторы значимости за пределами 0–100 должны отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventContext({
        eventId: "event",
        characterId: "npc",
        personalImpact: 50,
        emotionalIntensity: 50,
        unexpectedness: 50,
        experienceResonance: 50,
        relationshipSignificance: -1,
        perceivedValence: 0,
    }),
    "Некорректная значимость отношений должна отклоняться.",
);
assertThrows(
    () => createPersonalityFeatureEventContext({
        eventId: "event",
        characterId: "npc",
        personalImpact: 50,
        emotionalIntensity: 50,
        unexpectedness: 50,
        experienceResonance: 50,
        perceivedValence: 101,
    }),
    "Личная оценка за пределами -100–100 должна отклоняться.",
);
console.log("Проверка некорректных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
