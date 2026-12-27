import {
    createIndividualPersonalityEventResponseProfile,
    getPersonalityEventResponseParameterValue,
} from "./individualPersonalityEventResponseProfile";
import {
    PERSONALITY_EVENT_RESPONSE_CATALOG,
    type PersonalityEventResponseParameterId,
} from "./personalityEventResponseCatalog";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, message: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    assert(thrown, message);
}

const parameters = {} as Record<PersonalityEventResponseParameterId, number>;
for (const id of Object.keys(PERSONALITY_EVENT_RESPONSE_CATALOG) as PersonalityEventResponseParameterId[]) {
    parameters[id] = 50;
}
parameters.eventEmotionalSensitivity = 80;
parameters.negativeExperiencePersistence = 90;
parameters.emotionalRecoveryCapacity = 25;

console.log("=== ТЕСТЫ ИНДИВИДУАЛЬНОГО ПРОФИЛЯ РЕАКЦИИ НА СОБЫТИЯ ===");
const profile = createIndividualPersonalityEventResponseProfile({
    characterId: "npc-response-1",
    parameters,
    createdAtMinute: 120,
});
assert(profile.characterId === "npc-response-1", "ID персонажа должен сохраняться.");
assert(profile.createdAtMinute === 120 && profile.lastUpdatedMinute === 120, "Время создания и обновления должно инициализироваться.");
assert(getPersonalityEventResponseParameterValue(profile, "eventEmotionalSensitivity") === 80, "Значение параметра должно читаться.");
console.log("Создание и чтение индивидуального профиля: OK");

parameters.eventEmotionalSensitivity = 10;
assert(profile.parameters.eventEmotionalSensitivity === 80, "Профиль должен быть изолирован от исходного объекта.");
console.log("Копирование входных значений: OK");

const missing = { ...profile.parameters } as Partial<Record<PersonalityEventResponseParameterId, number>>;
delete missing.pastExperienceResonance;
expectError(() => createIndividualPersonalityEventResponseProfile({
    characterId: "npc-response-2",
    parameters: missing as Record<PersonalityEventResponseParameterId, number>,
    createdAtMinute: 0,
}), "Отсутствующий параметр должен отклоняться.");
console.log("Проверка полноты профиля: OK");

const unknown = { ...profile.parameters, unknownParameter: 50 };
expectError(() => createIndividualPersonalityEventResponseProfile({
    characterId: "npc-response-3",
    parameters: unknown as Record<PersonalityEventResponseParameterId, number>,
    createdAtMinute: 0,
}), "Неизвестный параметр должен отклоняться.");
expectError(() => createIndividualPersonalityEventResponseProfile({
    characterId: "npc-response-4",
    parameters: { ...profile.parameters, eventEmotionalSensitivity: 101 },
    createdAtMinute: 0,
}), "Значение выше 100 должно отклоняться.");
expectError(() => createIndividualPersonalityEventResponseProfile({
    characterId: "npc-response-5",
    parameters: profile.parameters,
    createdAtMinute: -1,
}), "Отрицательное время должно отклоняться.");
console.log("Проверка некорректных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
