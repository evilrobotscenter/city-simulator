import {
    evaluatePersonalityEventResponse,
} from "./personalityEventResponseEvaluation";
import {
    createIndividualPersonalityEventResponseProfile,
} from "./individualPersonalityEventResponseProfile";
import type {
    PersonalityEventResponseValues,
} from "./individualPersonalityEventResponseProfile";
import {
    createPersonalityFeatureEventContext,
} from "./personalityFeatureEventContext";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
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

function createProfile(
    characterId = "npc-1",
    overrides: Partial<PersonalityEventResponseValues> = {},
) {
    return createIndividualPersonalityEventResponseProfile({
        characterId,
        createdAtMinute: 0,
        parameters: {
            eventEmotionalSensitivity: 50,
            unexpectedEventSensitivity: 50,
            relationshipEventSensitivity: 50,
            pastExperienceResonance: 50,
            negativeExperiencePersistence: 50,
            emotionalRecoveryCapacity: 50,
            ...overrides,
        },
    });
}

function createContext(
    overrides: Partial<Parameters<typeof createPersonalityFeatureEventContext>[0]> = {},
) {
    return createPersonalityFeatureEventContext({
        eventId: "event-1",
        characterId: "npc-1",
        personalImpact: 80,
        emotionalIntensity: 70,
        unexpectedness: 60,
        experienceResonance: 40,
        relationshipSignificance: 90,
        perceivedValence: -70,
        ...overrides,
    });
}

console.log("=== ТЕСТЫ ИНДИВИДУАЛЬНОЙ ОЦЕНКИ РЕАКЦИИ НА СОБЫТИЯ ===");

const neutralProfile = createProfile();
const context = createContext();
const neutralResult = evaluatePersonalityEventResponse({
    profile: neutralProfile,
    context,
});
assert(neutralResult.characterId === "npc-1", "Результат должен содержать ID персонажа.");
assert(neutralResult.eventId === "event-1", "Результат должен содержать ID события.");
assert(neutralResult.emotionalSensitivityMultiplier === 1, "Нейтральная эмоциональная чувствительность должна давать коэффициент 1.");
assert(neutralResult.contextualSensitivityMultiplier === 1, "Нейтральные контекстные параметры должны давать коэффициент 1.");
assert(neutralResult.negativePersistenceMultiplier === 1, "Нейтральная устойчивость негативного опыта должна давать коэффициент 1.");
assert(neutralResult.emotionalRecoveryMultiplier === 1, "Нейтральная способность восстановления должна давать коэффициент 1.");
assert(neutralResult.lastingNegativeImpactScore !== null, "Для негативного события нужно рассчитать длительность последствий.");
assert(neutralResult.factors.length === 4, "При наличии значимости отношений должны учитываться четыре фактора чувствительности.");
console.log("Нейтральный профиль и полный разбор факторов: OK");

const sensitiveProfile = createProfile("npc-1", {
    eventEmotionalSensitivity: 100,
    unexpectedEventSensitivity: 100,
    relationshipEventSensitivity: 100,
    pastExperienceResonance: 100,
    negativeExperiencePersistence: 100,
    emotionalRecoveryCapacity: 0,
});
const sensitiveResult = evaluatePersonalityEventResponse({
    profile: sensitiveProfile,
    context,
});
assert(
    sensitiveResult.emotionalImpactScore > neutralResult.emotionalImpactScore,
    "Высокая чувствительность должна усиливать эмоциональное воздействие.",
);
assert(
    sensitiveResult.lastingNegativeImpactScore! > neutralResult.lastingNegativeImpactScore!,
    "Высокая устойчивость негативного опыта и низкое восстановление должны усиливать длительные последствия.",
);
console.log("Влияние высоких и низких индивидуальных параметров: OK");

const positiveResult = evaluatePersonalityEventResponse({
    profile: neutralProfile,
    context: createContext({ perceivedValence: 75 }),
});
assert(positiveResult.lastingNegativeImpactScore === null, "Для позитивного события негативные последствия не рассчитываются.");
const neutralValenceResult = evaluatePersonalityEventResponse({
    profile: neutralProfile,
    context: createContext({ perceivedValence: 0 }),
});
assert(neutralValenceResult.lastingNegativeImpactScore === null, "Для нейтрального события негативные последствия не рассчитываются.");
console.log("Разделение позитивной, нейтральной и негативной валентности: OK");

const withoutRelationship = evaluatePersonalityEventResponse({
    profile: neutralProfile,
    context: createContext({ relationshipSignificance: undefined }),
});
assert(withoutRelationship.factors.length === 3, "Без значимости отношений фактор отношений не должен участвовать в расчёте.");
assert(Number.isFinite(withoutRelationship.emotionalImpactScore), "Оценка без фактора отношений должна оставаться корректной.");
console.log("Обработка событий без межличностного компонента: OK");

expectError(
    () => evaluatePersonalityEventResponse({
        profile: neutralProfile,
        context: createContext({ characterId: "npc-2" }),
    }),
    "Нельзя оценивать событие по профилю другого персонажа.",
);
expectError(
    () => evaluatePersonalityEventResponse({
        profile: neutralProfile,
        context: createContext({ personalImpact: 101 }),
    }),
    "Некорректный контекст должен отклоняться.",
);
expectError(
    () => evaluatePersonalityEventResponse({
        profile: {
            ...neutralProfile,
            lastUpdatedMinute: -1,
        },
        context,
    }),
    "Некорректное время обновления профиля должно отклоняться.",
);
console.log("Проверка согласованности входных данных: OK");

const originalProfileValue = neutralProfile.parameters.eventEmotionalSensitivity;
const originalContextValue = context.personalImpact;
evaluatePersonalityEventResponse({ profile: neutralProfile, context });
assert(neutralProfile.parameters.eventEmotionalSensitivity === originalProfileValue, "Оценка не должна менять профиль.");
assert(context.personalImpact === originalContextValue, "Оценка не должна менять контекст.");
console.log("Чистота функции и отсутствие побочных эффектов: OK");


function assertClose(actual: number, expected: number, message: string): void {
    assert(Math.abs(actual - expected) < 0.000001, message);
}

const emotionalSensitivityLow = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { eventEmotionalSensitivity: 0 }),
    context,
});
const emotionalSensitivityHigh = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { eventEmotionalSensitivity: 100 }),
    context,
});
assertClose(emotionalSensitivityLow.emotionalSensitivityMultiplier, 0.5, "Нулевая эмоциональная чувствительность должна давать коэффициент 0.5.");
assertClose(emotionalSensitivityHigh.emotionalSensitivityMultiplier, 1.5, "Максимальная эмоциональная чувствительность должна давать коэффициент 1.5.");
assert(emotionalSensitivityLow.emotionalImpactScore < neutralResult.emotionalImpactScore, "Нулевая эмоциональная чувствительность должна ослаблять воздействие.");
assert(emotionalSensitivityHigh.emotionalImpactScore > neutralResult.emotionalImpactScore, "Максимальная эмоциональная чувствительность должна усиливать воздействие.");
console.log("Крайние значения общей эмоциональной чувствительности: OK");

const unexpectedContext = createContext({
    unexpectedness: 100,
    relationshipSignificance: 0,
    experienceResonance: 0,
});
const unexpectedBaseline = evaluatePersonalityEventResponse({
    profile: createProfile(),
    context: unexpectedContext,
});
const unexpectedLow = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { unexpectedEventSensitivity: 0 }),
    context: unexpectedContext,
});
const unexpectedHigh = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { unexpectedEventSensitivity: 100 }),
    context: unexpectedContext,
});
assertClose(unexpectedLow.factors.find((factor) => factor.parameterId === "unexpectedEventSensitivity")!.multiplier, 0.5, "Нулевая чувствительность к неожиданности должна давать коэффициент 0.5 при максимальном контексте.");
assertClose(unexpectedHigh.factors.find((factor) => factor.parameterId === "unexpectedEventSensitivity")!.multiplier, 1.5, "Максимальная чувствительность к неожиданности должна давать коэффициент 1.5 при максимальном контексте.");
assert(unexpectedLow.emotionalImpactScore < unexpectedBaseline.emotionalImpactScore, "Низкая чувствительность к неожиданности должна ослаблять воздействие неожиданного события.");
assert(unexpectedHigh.emotionalImpactScore > unexpectedBaseline.emotionalImpactScore, "Высокая чувствительность к неожиданности должна усиливать воздействие неожиданного события.");
console.log("Крайние значения чувствительности к неожиданным событиям: OK");

const relationshipContext = createContext({
    unexpectedness: 0,
    relationshipSignificance: 100,
    experienceResonance: 0,
});
const relationshipBaseline = evaluatePersonalityEventResponse({
    profile: createProfile(),
    context: relationshipContext,
});
const relationshipLow = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { relationshipEventSensitivity: 0 }),
    context: relationshipContext,
});
const relationshipHigh = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { relationshipEventSensitivity: 100 }),
    context: relationshipContext,
});
assertClose(relationshipLow.factors.find((factor) => factor.parameterId === "relationshipEventSensitivity")!.multiplier, 0.5, "Нулевая чувствительность к событиям отношений должна давать коэффициент 0.5 при максимальном контексте.");
assertClose(relationshipHigh.factors.find((factor) => factor.parameterId === "relationshipEventSensitivity")!.multiplier, 1.5, "Максимальная чувствительность к событиям отношений должна давать коэффициент 1.5 при максимальном контексте.");
assert(relationshipLow.emotionalImpactScore < relationshipBaseline.emotionalImpactScore, "Низкая чувствительность к отношениям должна ослаблять значимое событие отношений.");
assert(relationshipHigh.emotionalImpactScore > relationshipBaseline.emotionalImpactScore, "Высокая чувствительность к отношениям должна усиливать значимое событие отношений.");
console.log("Крайние значения чувствительности к событиям отношений: OK");

const experienceContext = createContext({
    unexpectedness: 0,
    relationshipSignificance: 0,
    experienceResonance: 100,
});
const experienceBaseline = evaluatePersonalityEventResponse({
    profile: createProfile(),
    context: experienceContext,
});
const experienceLow = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { pastExperienceResonance: 0 }),
    context: experienceContext,
});
const experienceHigh = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { pastExperienceResonance: 100 }),
    context: experienceContext,
});
assertClose(experienceLow.factors.find((factor) => factor.parameterId === "pastExperienceResonance")!.multiplier, 0.5, "Низкий резонанс прошлого опыта должен давать коэффициент 0.5 при максимальном контексте.");
assertClose(experienceHigh.factors.find((factor) => factor.parameterId === "pastExperienceResonance")!.multiplier, 1.5, "Высокий резонанс прошлого опыта должен давать коэффициент 1.5 при максимальном контексте.");
assert(experienceLow.emotionalImpactScore < experienceBaseline.emotionalImpactScore, "Низкий резонанс прошлого опыта должен ослаблять влияние похожего события.");
assert(experienceHigh.emotionalImpactScore > experienceBaseline.emotionalImpactScore, "Высокий резонанс прошлого опыта должен усиливать влияние похожего события.");
console.log("Крайние значения резонанса прошлого опыта: OK");

const persistenceLow = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { negativeExperiencePersistence: 0 }),
    context,
});
const persistenceHigh = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { negativeExperiencePersistence: 100 }),
    context,
});
assertClose(persistenceLow.negativePersistenceMultiplier, 0.5, "Низкая устойчивость негативного опыта должна давать коэффициент 0.5.");
assertClose(persistenceHigh.negativePersistenceMultiplier, 1.5, "Высокая устойчивость негативного опыта должна давать коэффициент 1.5.");
assert(persistenceLow.lastingNegativeImpactScore! < neutralResult.lastingNegativeImpactScore!, "Низкая устойчивость негативного опыта должна уменьшать длительные последствия.");
assert(persistenceHigh.lastingNegativeImpactScore! > neutralResult.lastingNegativeImpactScore!, "Высокая устойчивость негативного опыта должна увеличивать длительные последствия.");
console.log("Крайние значения устойчивости негативного опыта: OK");

const recoveryLow = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { emotionalRecoveryCapacity: 0 }),
    context,
});
const recoveryHigh = evaluatePersonalityEventResponse({
    profile: createProfile("npc-1", { emotionalRecoveryCapacity: 100 }),
    context,
});
assertClose(recoveryLow.emotionalRecoveryMultiplier, 1.5, "Нулевая способность к восстановлению должна давать коэффициент 1.5.");
assertClose(recoveryHigh.emotionalRecoveryMultiplier, 0.5, "Максимальная способность к восстановлению должна давать коэффициент 0.5.");
assert(recoveryLow.lastingNegativeImpactScore! > neutralResult.lastingNegativeImpactScore!, "Низкая способность к восстановлению должна увеличивать длительные последствия.");
assert(recoveryHigh.lastingNegativeImpactScore! < neutralResult.lastingNegativeImpactScore!, "Высокая способность к восстановлению должна уменьшать длительные последствия.");
console.log("Крайние значения способности к эмоциональному восстановлению: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
