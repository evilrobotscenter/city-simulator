import {
    createIndividualMotivationsProfile,
    getIndividualMotivationSettings,
} from "./individualMotivationsProfile";
import { MOTIVATION_CATALOG } from "./motivationCatalog";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(action: () => unknown, message: string): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ИНДИВИДУАЛЬНОГО ПРОФИЛЯ МОТИВАЦИЙ ===");

const profile = createIndividualMotivationsProfile("npc-1");
const motivationIds = Object.keys(MOTIVATION_CATALOG);

assert(
    Object.keys(profile.motivations).length === motivationIds.length,
    "Профиль должен содержать настройки всех мотиваций каталога.",
);
console.log("Полнота индивидуального профиля: OK");

assert(
    Object.values(profile.motivations).every(
        (setting) => setting.enabled === false,
    ),
    "Все мотивации по умолчанию должны быть выключены.",
);
console.log("Мотивации по умолчанию выключены: OK");

assert(
    Object.values(profile.motivations).every(
        (setting) => setting.importance === 50,
    ),
    "Важность неактивных мотиваций по умолчанию должна быть нейтральной.",
);
console.log("Значения по умолчанию: OK");

const customized = createIndividualMotivationsProfile("npc-2", {
    career: { enabled: true, importance: 90 },
    adventure: { enabled: true, importance: 65 },
    parenthood: { enabled: false, importance: 10 },
});

assert(
    customized.motivations.career.enabled &&
        customized.motivations.career.importance === 90,
    "Настройки карьеры должны применяться.",
);
assert(
    customized.motivations.adventure.enabled &&
        customized.motivations.adventure.importance === 65,
    "Настройки приключений должны применяться.",
);
assert(
    !customized.motivations.parenthood.enabled &&
        customized.motivations.parenthood.importance === 10,
    "Выключенная мотивация должна сохранять заданную важность.",
);
console.log("Индивидуальные переопределения: OK");

assert(
    getIndividualMotivationSettings(customized, "career") ===
        customized.motivations.career,
    "Получение настроек по ID должно возвращать запись профиля.",
);
console.log("Получение настроек по ID: OK");

assertThrows(
    () => createIndividualMotivationsProfile(""),
    "Пустой идентификатор персонажа должен вызывать ошибку.",
);
assertThrows(
    () =>
        createIndividualMotivationsProfile("npc-3", {
            unknownMotivation: { enabled: true },
        } as never),
    "Неизвестная мотивация должна вызывать ошибку.",
);
assertThrows(
    () =>
        createIndividualMotivationsProfile("npc-3", {
            career: { importance: -1 },
        }),
    "Важность ниже 0 должна вызывать ошибку.",
);
assertThrows(
    () =>
        createIndividualMotivationsProfile("npc-3", {
            career: { importance: 101 },
        }),
    "Важность выше 100 должна вызывать ошибку.",
);
assertThrows(
    () =>
        createIndividualMotivationsProfile("npc-3", {
            career: { importance: Number.NaN },
        }),
    "Некорректное числовое значение должно вызывать ошибку.",
);
assertThrows(
    () =>
        createIndividualMotivationsProfile("npc-3", {
            career: { enabled: "yes" },
        } as never),
    "Некорректное значение enabled должно вызывать ошибку.",
);
console.log("Проверка некорректных данных: OK");

const first = createIndividualMotivationsProfile("npc-4", {
    creativity: { enabled: true, importance: 80 },
});
const second = createIndividualMotivationsProfile("npc-5");

assert(
    first.motivations.creativity.enabled &&
        !second.motivations.creativity.enabled,
    "Профили разных персонажей должны быть независимыми.",
);
console.log("Независимость профилей персонажей: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
