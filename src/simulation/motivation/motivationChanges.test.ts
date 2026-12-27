import {
    changeIndividualMotivation,
} from "./motivationChanges";
import {
    createIndividualMotivationsProfile,
} from "./individualMotivationsProfile";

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

console.log("=== ТЕСТЫ ИЗМЕНЕНИЯ ИНДИВИДУАЛЬНЫХ МОТИВАЦИЙ ===");

const profile = createIndividualMotivationsProfile("npc-change-1", {
    family: { enabled: false, importance: 40 },
    career: { enabled: true, importance: 70 },
});

const result = changeIndividualMotivation(profile, {
    recordId: "change-family-1",
    motivationId: "family",
    settings: { enabled: true, importance: 85 },
    reason: "Персонаж решил создать семью.",
    occurredAtMinute: 500,
});

assert(
    result.profile.motivations.family.enabled &&
    result.profile.motivations.family.importance === 85,
    "Новый профиль должен содержать обновлённую мотивацию.",
);
assert(
    result.profile.motivations.career.enabled &&
    result.profile.motivations.career.importance === 70,
    "Остальные мотивации должны остаться без изменений.",
);
assert(
    result.record.characterId === profile.characterId &&
    result.record.motivationId === "family" &&
    result.record.previous.importance === 40 &&
    result.record.current.importance === 85,
    "История должна содержать персонажа, мотивацию и обе версии настроек.",
);
console.log("Изменение профиля и создание записи истории: OK");

assert(
    profile.motivations.family.enabled === false &&
    profile.motivations.family.importance === 40,
    "Исходный профиль не должен изменяться.",
);
assert(
    result.profile !== profile &&
    result.profile.motivations !== profile.motivations &&
    result.profile.motivations.family !== profile.motivations.family,
    "Изменение должно создавать новые объекты профиля и настроек.",
);
console.log("Неизменность исходного профиля: OK");

assertThrows(
    () => changeIndividualMotivation(profile, {
        recordId: "change-invalid",
        motivationId: "family",
        settings: { enabled: false, importance: 40 },
        reason: "Настройка не меняется.",
        occurredAtMinute: 600,
    }),
    "Нельзя создавать запись без фактического изменения.",
);
assertThrows(
    () => changeIndividualMotivation(profile, {
        recordId: "change-invalid",
        motivationId: "family",
        settings: { enabled: true, importance: 101 },
        reason: "Некорректная важность.",
        occurredAtMinute: 600,
    }),
    "Некорректная новая важность должна отклоняться.",
);
assertThrows(
    () => changeIndividualMotivation(profile, {
        recordId: "change-invalid",
        motivationId: "family",
        settings: { enabled: true, importance: 80 },
        reason: "",
        occurredAtMinute: 600,
    }),
    "Пустая причина должна отклоняться.",
);
assertThrows(
    () => changeIndividualMotivation(profile, {
        recordId: "change-invalid",
        motivationId: "family",
        settings: { enabled: true, importance: 80 },
        reason: "Причина есть.",
        occurredAtMinute: -1,
    }),
    "Некорректное игровое время должно отклоняться.",
);
assertThrows(
    () => changeIndividualMotivation(profile, {
        recordId: "change-invalid",
        motivationId: "unknown" as never,
        settings: { enabled: true, importance: 80 },
        reason: "Неизвестная мотивация.",
        occurredAtMinute: 600,
    }),
    "Неизвестная мотивация должна отклоняться.",
);
console.log("Проверка некорректных изменений: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
