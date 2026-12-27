import {
    createNeedContextProfile,
    DEFAULT_NEED_CONTEXT,
    getNeedContextFactors,
} from "./needContext";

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

console.log("=== ТЕСТЫ КОНТЕКСТНЫХ ФАКТОРОВ ПОТРЕБНОСТЕЙ ===");

const profile = createNeedContextProfile("npc-context-1", {
    hunger: {
        urgency: 90,
        availability: 80,
        opportunity: 30,
    },
    communication: {
        urgency: 20,
        availability: 100,
        opportunity: 95,
    },
});

assert(
    profile.characterId === "npc-context-1",
    "Профиль должен сохранять ID персонажа.",
);
console.log("Создание профиля: OK");

assert(
    Object.keys(profile.needs).length === 16,
    "Контекст должен быть создан для всех потребностей каталога.",
);
console.log("Полнота контекстного профиля: OK");

const hunger = getNeedContextFactors(profile, "hunger");
assert(
    hunger.urgency === 90 &&
    hunger.availability === 80 &&
    hunger.opportunity === 30,
    "Переопределённые факторы должны сохраняться.",
);
console.log("Индивидуальные контекстные факторы: OK");

const thirst = getNeedContextFactors(profile, "thirst");
assert(
    thirst.urgency === DEFAULT_NEED_CONTEXT.urgency &&
    thirst.availability === DEFAULT_NEED_CONTEXT.availability &&
    thirst.opportunity === DEFAULT_NEED_CONTEXT.opportunity,
    "Неуказанные потребности должны получать нейтральные значения.",
);
console.log("Значения по умолчанию: OK");

assertThrows(
    () => createNeedContextProfile(""),
    "Нельзя создавать профиль без ID персонажа.",
);
assertThrows(
    () => createNeedContextProfile("npc-invalid", {
        hunger: { urgency: 101 },
    }),
    "Факторы не должны выходить за диапазон 0–100.",
);
assertThrows(
    () => createNeedContextProfile("npc-invalid", {
        hunger: { availability: Number.NaN },
    }),
    "Факторы должны быть конечными числами.",
);
assertThrows(
    () => createNeedContextProfile("npc-invalid", {
        unknownNeed: { urgency: 50 },
    } as never),
    "Неизвестные потребности должны отклоняться.",
);
console.log("Проверка некорректных данных: OK");

const independent = createNeedContextProfile("npc-context-2");
assert(
    independent.needs.hunger.urgency === DEFAULT_NEED_CONTEXT.urgency,
    "Профили разных персонажей должны быть независимыми.",
);
console.log("Независимость профилей: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
