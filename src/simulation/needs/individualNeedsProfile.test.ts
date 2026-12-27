import {
    createIndividualNeedsProfile,
    getIndividualNeedSettings,
} from "./individualNeedsProfile";
import { NEED_CATALOG } from "./needCatalog";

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

console.log("=== ТЕСТЫ ИНДИВИДУАЛЬНОГО ПРОФИЛЯ ПОТРЕБНОСТЕЙ ===");

const profile = createIndividualNeedsProfile("npc-1");

assert(
    profile.characterId === "npc-1" &&
    Object.keys(profile.needs).length === Object.keys(NEED_CATALOG).length,
    "Профиль должен содержать настройки всех потребностей персонажа.",
);
console.log("Создание полного профиля: OK");

assert(
    profile.needs.hunger.enabled &&
    profile.needs.hunger.importance === NEED_CATALOG.hunger.defaultImportance &&
    profile.needs.hunger.sensitivity === 50,
    "Обычные потребности должны получать настройки по умолчанию.",
);
console.log("Настройки обязательной потребности по умолчанию: OK");

assert(
    !profile.needs.romanticIntimacy.enabled &&
    !profile.needs.recognition.enabled,
    "Необязательные потребности должны быть выключены по умолчанию.",
);
console.log("Необязательные потребности выключены по умолчанию: OK");

const customized = createIndividualNeedsProfile("npc-2", {
    communication: {
        importance: 90,
        sensitivity: 85,
    },
    romanticIntimacy: {
        enabled: true,
        importance: 65,
        sensitivity: 70,
    },
    recognition: {
        enabled: false,
        importance: 5,
    },
});

assert(
    customized.needs.communication.importance === 90 &&
    customized.needs.communication.sensitivity === 85,
    "Индивидуальные значения должны заменять значения по умолчанию.",
);
console.log("Переопределение важности и чувствительности: OK");

assert(
    customized.needs.romanticIntimacy.enabled &&
    customized.needs.romanticIntimacy.importance === 65 &&
    customized.needs.recognition.enabled === false &&
    customized.needs.recognition.importance === 5,
    "Можно включать необязательные потребности и отдельно настраивать их важность.",
);
console.log("Индивидуальная активация необязательных потребностей: OK");

assert(
    getIndividualNeedSettings(customized, "communication") ===
    customized.needs.communication,
    "Получение настроек потребности должно возвращать запись профиля.",
);
console.log("Получение индивидуальных настроек: OK");

assertThrows(
    () => createIndividualNeedsProfile(" "),
    "Нельзя создавать профиль с пустым идентификатором.",
);
assertThrows(
    () => createIndividualNeedsProfile("npc-invalid", {
        hunger: { importance: 101 },
    }),
    "Важность за пределами диапазона должна отклоняться.",
);
assertThrows(
    () => createIndividualNeedsProfile("npc-invalid", {
        thirst: { sensitivity: -1 },
    }),
    "Чувствительность за пределами диапазона должна отклоняться.",
);
assertThrows(
    () => createIndividualNeedsProfile("npc-invalid", {
        sleep: { enabled: 1 as unknown as boolean },
    }),
    "Некорректное значение enabled должно отклоняться.",
);
assertThrows(
    () => createIndividualNeedsProfile(
        "npc-invalid",
        { unknownNeed: { enabled: true } } as never,
    ),
    "Неизвестный идентификатор потребности должен отклоняться.",
);
console.log("Проверка некорректных входных данных: OK");

assert(
    profile.needs.communication.importance ===
    NEED_CATALOG.communication.defaultImportance,
    "Настройка одного профиля не должна менять другой профиль или каталог.",
);
console.log("Независимость профилей и каталога: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
