import {
    createIndividualPersonalityProfile,
    getPersonalityTraitValue,
    type PersonalityTraitValues,
} from "./individualPersonalityProfile";
import {
    PERSONALITY_TRAIT_CATALOG,
    type PersonalityTraitId,
} from "./personalityCatalog";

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

function createTestTraits(): PersonalityTraitValues {
    const traits = {} as PersonalityTraitValues;
    let index = 0;

    for (const rawTraitId of Object.keys(PERSONALITY_TRAIT_CATALOG)) {
        const traitId = rawTraitId as PersonalityTraitId;
        traits[traitId] = (index * 17) % 101;
        index += 1;
    }

    return traits;
}

console.log("=== ТЕСТЫ ИНДИВИДУАЛЬНОГО ПРОФИЛЯ ЛИЧНОСТИ ===");

const traits = createTestTraits();
const profile = createIndividualPersonalityProfile({
    characterId: "npc-001",
    traits,
    createdAtMinute: 120,
});

assert(profile.characterId === "npc-001", "Профиль должен хранить ID персонажа.");
assert(
    Object.keys(profile.traits).length === 38,
    "Профиль должен содержать все 38 черт характера.",
);
assert(
    profile.createdAtMinute === 120 && profile.lastUpdatedMinute === 120,
    "Начальное время создания и обновления должно совпадать.",
);
console.log("Создание полного профиля: OK");

assert(
    getPersonalityTraitValue(profile, "empathy") === traits.empathy,
    "Получение значения отдельной черты должно возвращать её значение.",
);
console.log("Получение значения черты: OK");

traits.empathy = 0;
assert(
    profile.traits.empathy !== 0,
    "Профиль не должен зависеть от исходного объекта значений.",
);
console.log("Независимость копии значений: OK");

const returnedTraits = profile.traits as Record<string, number>;
returnedTraits.empathy = 100;
assert(
    profile.traits.empathy === 100,
    "Проверка доступности собственного объекта профиля.",
);
console.log("Собственное хранилище значений профиля: OK");

const incompleteTraits = createTestTraits();
delete (incompleteTraits as Partial<PersonalityTraitValues>).empathy;
expectError(
    () =>
        createIndividualPersonalityProfile({
            characterId: "npc-002",
            traits: incompleteTraits,
            createdAtMinute: 0,
        }),
    "Профиль с отсутствующей чертой должен отклоняться.",
);
console.log("Проверка обязательности всех черт: OK");

const unknownTraits = {
    ...createTestTraits(),
    unknownTrait: 50,
} as PersonalityTraitValues;
expectError(
    () =>
        createIndividualPersonalityProfile({
            characterId: "npc-003",
            traits: unknownTraits,
            createdAtMinute: 0,
        }),
    "Неизвестная черта должна отклоняться.",
);
console.log("Проверка неизвестных черт: OK");

for (const invalidValue of [-1, 101, Number.NaN, Number.POSITIVE_INFINITY]) {
    const invalidTraits = createTestTraits();
    invalidTraits.empathy = invalidValue;

    expectError(
        () =>
            createIndividualPersonalityProfile({
                characterId: "npc-004",
                traits: invalidTraits,
                createdAtMinute: 0,
            }),
        `Некорректное значение черты ${invalidValue} должно отклоняться.`,
    );
}
console.log("Проверка диапазона значений: OK");

for (const invalidMinute of [-1, 1.5, Number.NaN]) {
    expectError(
        () =>
            createIndividualPersonalityProfile({
                characterId: "npc-005",
                traits: createTestTraits(),
                createdAtMinute: invalidMinute,
            }),
        `Некорректное игровое время ${invalidMinute} должно отклоняться.`,
    );
}
console.log("Проверка игрового времени: OK");

expectError(
    () =>
        createIndividualPersonalityProfile({
            characterId: "   ",
            traits: createTestTraits(),
            createdAtMinute: 0,
        }),
    "Пустой ID персонажа должен отклоняться.",
);
console.log("Проверка ID персонажа: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
