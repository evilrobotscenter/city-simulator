import {
    applyMotivationEventRule,
} from "./motivationEventRuleApplication";
import {
    createIndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    createMotivationEventRule,
} from "./motivationEventRules";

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

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ ПРАВИЛ К МОТИВАЦИЯМ ===");

const profile = createIndividualMotivationsProfile("npc-1", {
    romanticPartnership: { enabled: true, importance: 40 },
    career: { enabled: false, importance: 25 },
});

const increaseRule = createMotivationEventRule({
    id: "relationship-started",
    eventType: "serious_relationship_started",
    motivationId: "romanticPartnership",
    importanceDelta: 20,
    activationEffect: "preserve",
    description: "Начало серьёзных отношений усиливает значимость партнёрства.",
});

const increased = applyMotivationEventRule(profile, increaseRule);
assert(increased.changed, "Важность должна измениться.");
assert(increased.current.importance === 60, "Важность должна вырасти с 40 до 60.");
assert(increased.current.enabled, "Эффект preserve должен сохранить enabled.");
assert(
    profile.motivations.romanticPartnership.importance === 40,
    "Исходный профиль не должен измениться.",
);
console.log("Изменение важности и неизменность исходного профиля: OK");

const enableRule = createMotivationEventRule({
    id: "career-enabled",
    eventType: "career_opportunity",
    motivationId: "career",
    importanceDelta: 10,
    activationEffect: "enable",
    description: "Событие активирует стремление к карьере.",
});
const enabled = applyMotivationEventRule(profile, enableRule);
assert(enabled.current.enabled, "Эффект enable должен включить мотивацию.");
assert(enabled.current.importance === 35, "Важность должна увеличиться до 35.");
console.log("Включение мотивации: OK");

const disableRule = createMotivationEventRule({
    id: "career-disabled",
    eventType: "career_disappointment",
    motivationId: "career",
    importanceDelta: -10,
    activationEffect: "disable",
    description: "Событие снижает значимость карьеры и выключает мотивацию.",
});
const disabled = applyMotivationEventRule(profile, disableRule);
assert(!disabled.current.enabled, "Эффект disable должен выключить мотивацию.");
assert(disabled.current.importance === 15, "Важность должна уменьшиться до 15.");
console.log("Выключение мотивации: OK");

const upperClampRule = createMotivationEventRule({
    id: "upper-clamp",
    eventType: "major_success",
    motivationId: "romanticPartnership",
    importanceDelta: 100,
    activationEffect: "preserve",
    description: "Проверка верхней границы важности.",
});
const upperClamped = applyMotivationEventRule(
    createIndividualMotivationsProfile("npc-2", {
        romanticPartnership: { enabled: true, importance: 90 },
    }),
    upperClampRule,
);
assert(upperClamped.current.importance === 100, "Важность не должна превышать 100.");

const lowerClampRule = createMotivationEventRule({
    id: "lower-clamp",
    eventType: "major_loss",
    motivationId: "romanticPartnership",
    importanceDelta: -100,
    activationEffect: "preserve",
    description: "Проверка нижней границы важности.",
});
const lowerClamped = applyMotivationEventRule(
    createIndividualMotivationsProfile("npc-3", {
        romanticPartnership: { enabled: true, importance: 10 },
    }),
    lowerClampRule,
);
assert(lowerClamped.current.importance === 0, "Важность не должна опускаться ниже 0.");
console.log("Ограничение важности диапазоном 0–100: OK");

const noChangeRule = createMotivationEventRule({
    id: "no-change",
    eventType: "neutral_event",
    motivationId: "romanticPartnership",
    importanceDelta: 0,
    activationEffect: "preserve",
    description: "Правило без фактического изменения.",
});
const noChange = applyMotivationEventRule(profile, noChangeRule);
assert(!noChange.changed, "При отсутствии изменений changed должен быть false.");
assert(noChange.profile === profile, "При отсутствии изменений профиль должен остаться тем же объектом.");
console.log("Отсутствие фиктивного изменения: OK");

assertThrows(
    () => applyMotivationEventRule(null as never, increaseRule),
    "Некорректный профиль должен приводить к ошибке.",
);
assertThrows(
    () => applyMotivationEventRule(
        profile,
        { ...increaseRule, importanceDelta: 101 },
    ),
    "Некорректное правило должно приводить к ошибке.",
);
console.log("Проверка некорректных входных данных: OK");

const incompleteProfile = {
    ...profile,
    motivations: {
        ...profile.motivations,
    } as typeof profile.motivations,
};
delete (incompleteProfile.motivations as Partial<typeof profile.motivations>).family;
assertThrows(
    () => applyMotivationEventRule(incompleteProfile, increaseRule),
    "Неполный профиль должен приводить к ошибке.",
);
console.log("Проверка полноты профиля: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
