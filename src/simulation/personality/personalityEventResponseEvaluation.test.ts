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

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
