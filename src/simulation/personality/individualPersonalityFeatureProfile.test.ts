import {
    createIndividualPersonalityFeatureProfile,
    getPersonalityFeatureValue,
    type PersonalityFeatureValues,
} from "./individualPersonalityFeatureProfile";
import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function expectError(operation: () => unknown, message: string): void {
    let thrown = false;

    try {
        operation();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

function createTestFeatures(): PersonalityFeatureValues {
    const features = {} as PersonalityFeatureValues;
    let index = 0;

    for (const rawFeatureId of Object.keys(PERSONALITY_FEATURE_CATALOG)) {
        const featureId = rawFeatureId as PersonalityFeatureId;
        features[featureId] = (index * 19) % 101;
        index += 1;
    }

    return features;
}

console.log("=== ТЕСТЫ ИНДИВИДУАЛЬНОГО ПРОФИЛЯ ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

const features = createTestFeatures();
const profile = createIndividualPersonalityFeatureProfile({
    characterId: "npc-001",
    features,
    createdAtMinute: 240,
});

assert(profile.characterId === "npc-001", "Профиль должен хранить ID персонажа.");
assert(
    Object.keys(profile.features).length === 20,
    "Профиль должен содержать все 20 психологических особенностей.",
);
assert(
    profile.createdAtMinute === 240 && profile.lastUpdatedMinute === 240,
    "Начальное время создания и обновления должно совпадать.",
);
console.log("Создание полного профиля: OK");

assert(
    getPersonalityFeatureValue(profile, "fearOfAbandonment") === features.fearOfAbandonment,
    "Получение значения особенности должно возвращать её выраженность.",
);
console.log("Получение значения особенности: OK");

features.fearOfAbandonment = 0;
assert(
    profile.features.fearOfAbandonment !== 0,
    "Профиль не должен зависеть от исходного объекта значений.",
);
console.log("Независимая копия значений: OK");

const incompleteFeatures = createTestFeatures();
delete (incompleteFeatures as Partial<PersonalityFeatureValues>).rumination;
expectError(
    () =>
        createIndividualPersonalityFeatureProfile({
            characterId: "npc-002",
            features: incompleteFeatures,
            createdAtMinute: 0,
        }),
    "Профиль с отсутствующей особенностью должен отклоняться.",
);
console.log("Проверка обязательности всех особенностей: OK");

const unknownFeatures = {
    ...createTestFeatures(),
    unknownFeature: 50,
} as PersonalityFeatureValues;
expectError(
    () =>
        createIndividualPersonalityFeatureProfile({
            characterId: "npc-003",
            features: unknownFeatures,
            createdAtMinute: 0,
        }),
    "Неизвестная особенность должна отклоняться.",
);
console.log("Проверка неизвестных особенностей: OK");

for (const invalidValue of [-1, 101, Number.NaN, Number.POSITIVE_INFINITY]) {
    const invalidFeatures = createTestFeatures();
    invalidFeatures.fearOfAbandonment = invalidValue;

    expectError(
        () =>
            createIndividualPersonalityFeatureProfile({
                characterId: "npc-004",
                features: invalidFeatures,
                createdAtMinute: 0,
            }),
        `Некорректная выраженность ${invalidValue} должна отклоняться.`,
    );
}
console.log("Проверка диапазона выраженности: OK");

for (const invalidMinute of [-1, 1.5, Number.NaN]) {
    expectError(
        () =>
            createIndividualPersonalityFeatureProfile({
                characterId: "npc-005",
                features: createTestFeatures(),
                createdAtMinute: invalidMinute,
            }),
        `Некорректное игровое время ${invalidMinute} должно отклоняться.`,
    );
}
console.log("Проверка игрового времени: OK");

expectError(
    () =>
        createIndividualPersonalityFeatureProfile({
            characterId: "   ",
            features: createTestFeatures(),
            createdAtMinute: 0,
        }),
    "Пустой ID персонажа должен отклоняться.",
);
console.log("Проверка ID персонажа: OK");

expectError(
    () => getPersonalityFeatureValue(profile, "unknownFeature" as PersonalityFeatureId),
    "Неизвестная особенность при чтении должна отклоняться.",
);
console.log("Проверка неизвестной особенности при чтении: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
