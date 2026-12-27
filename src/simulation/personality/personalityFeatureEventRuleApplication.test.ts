import {
    applyPersonalityFeatureEventRule,
} from "./personalityFeatureEventRuleApplication";
import {
    createIndividualPersonalityFeatureProfile,
} from "./individualPersonalityFeatureProfile";
import {
    createPersonalityFeatureEventRule,
} from "./personalityFeatureEventRules";
import {
    generatePersonalityFeatureValues,
} from "./personalityFeatureGeneration";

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

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ ПРАВИЛ К ПСИХОЛОГИЧЕСКИМ ОСОБЕННОСТЯМ ===");

const profile = createIndividualPersonalityFeatureProfile({
    characterId: "npc-1",
    features: generatePersonalityFeatureValues("feature-event-application"),
    createdAtMinute: 100,
});
const initialValue = profile.features.fearOfAbandonment;

const increaseRule = createPersonalityFeatureEventRule({
    id: "abandonment-experience",
    eventType: "close_personal_loss",
    featureId: "fearOfAbandonment",
    valueDelta: 15,
    description: "Тяжёлая утрата может усилить страх одиночества.",
});
const increased = applyPersonalityFeatureEventRule(profile, increaseRule, 150);
assert(increased.changed, "Выраженность особенности должна измениться.");
assert(
    increased.current === Math.min(100, initialValue + 15),
    "Значение должно увеличиться с учётом верхней границы.",
);
assert(
    profile.features.fearOfAbandonment === initialValue,
    "Исходный профиль не должен измениться.",
);
assert(
    increased.profile.lastUpdatedMinute === 150,
    "Время последнего обновления должно соответствовать событию.",
);
console.log("Изменение значения и неизменность исходного профиля: OK");

const decreaseRule = createPersonalityFeatureEventRule({
    id: "supportive-relationship",
    eventType: "stable_supportive_relationship",
    featureId: "fearOfAbandonment",
    valueDelta: -20,
    description: "Опыт надёжных отношений может ослабить страх одиночества.",
});
const decreased = applyPersonalityFeatureEventRule(
    createIndividualPersonalityFeatureProfile({
        characterId: "npc-2",
        features: {
            ...generatePersonalityFeatureValues("feature-event-decrease"),
            fearOfAbandonment: 10,
        },
        createdAtMinute: 0,
    }),
    decreaseRule,
    20,
);
assert(decreased.current === 0, "Значение не должно опускаться ниже 0.");
console.log("Ограничение нижней границы 0: OK");

const upperProfile = createIndividualPersonalityFeatureProfile({
    characterId: "npc-3",
    features: {
        ...generatePersonalityFeatureValues("feature-event-upper"),
        fearOfAbandonment: 95,
    },
    createdAtMinute: 0,
});
const upperResult = applyPersonalityFeatureEventRule(
    upperProfile,
    increaseRule,
    10,
);
assert(upperResult.current === 100, "Значение не должно превышать 100.");
console.log("Ограничение верхней границы 100: OK");

const noChangeProfile = createIndividualPersonalityFeatureProfile({
    characterId: "npc-4",
    features: {
        ...generatePersonalityFeatureValues("feature-event-no-change"),
        fearOfAbandonment: 100,
    },
    createdAtMinute: 0,
});
const noChange = applyPersonalityFeatureEventRule(
    noChangeProfile,
    increaseRule,
    10,
);
assert(!noChange.changed, "При отсутствии фактического изменения changed должен быть false.");
assert(
    noChange.profile === noChangeProfile,
    "При отсутствии изменения должен возвращаться исходный объект профиля.",
);
console.log("Отсутствие фиктивного изменения: OK");

assertThrows(
    () => applyPersonalityFeatureEventRule(null as never, increaseRule, 10),
    "Некорректный профиль должен приводить к ошибке.",
);
assertThrows(
    () => applyPersonalityFeatureEventRule(profile, { ...increaseRule, valueDelta: 101 }, 150),
    "Некорректное правило должно приводить к ошибке.",
);
assertThrows(
    () => applyPersonalityFeatureEventRule(profile, increaseRule, 99),
    "Событие не должно предшествовать последнему обновлению профиля.",
);
assertThrows(
    () => applyPersonalityFeatureEventRule(profile, increaseRule, 100.5),
    "Время события должно быть целым числом.",
);
console.log("Проверка некорректных входных данных и времени: OK");

const incompleteProfile = {
    ...profile,
    features: { ...profile.features },
};
delete (incompleteProfile.features as Partial<typeof profile.features>).fearOfAbandonment;
assertThrows(
    () => applyPersonalityFeatureEventRule(incompleteProfile, increaseRule, 150),
    "Неполный профиль должен приводить к ошибке.",
);
console.log("Проверка полноты профиля: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
