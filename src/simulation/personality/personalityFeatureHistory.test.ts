import {
    createIndividualPersonalityFeatureProfile,
} from "./individualPersonalityFeatureProfile";
import {
    changeIndividualPersonalityFeature,
} from "./personalityFeatureChanges";
import {
    addCharacterPersonalityFeatureHistoryRecord,
    getCharacterPersonalityFeatureHistory,
    getCharacterPersonalityFeatureHistoryByFeature,
    getCharacterPersonalityFeatureHistoryCount,
    removeCharacterPersonalityFeatureHistory,
    resetPersonalityFeatureHistoryStore,
} from "./personalityFeatureHistoryStore";
import {
    generatePersonalityFeatureValues,
} from "./personalityFeatureGeneration";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function assertThrows(action: () => void, message: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    assert(thrown, message);
}

console.log("=== ТЕСТЫ ИСТОРИИ ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

const profile = createIndividualPersonalityFeatureProfile({
    characterId: "npc-feature-history",
    features: generatePersonalityFeatureValues("feature-history-seed"),
    createdAtMinute: 10,
});
const initial = profile.features.fearOfAbandonment;
const changed = changeIndividualPersonalityFeature(profile, {
    recordId: "feature-change-1",
    featureId: "fearOfAbandonment",
    value: Math.min(100, initial + 12),
    reason: "Персонаж пережил значимое событие.",
    occurredAtMinute: 20,
});
assert(changed.record.previous === initial, "В записи должно быть прежнее значение.");
assert(changed.record.current === Math.min(100, initial + 12), "В записи должно быть новое значение.");
assert(profile.features.fearOfAbandonment === initial, "Исходный профиль не должен мутировать.");
assert(changed.profile.lastUpdatedMinute === 20, "Время обновления должно измениться.");
console.log("Создание записи вместе с изменением профиля: OK");

assertThrows(
    () => changeIndividualPersonalityFeature(changed.profile, {
        recordId: "feature-change-noop",
        featureId: "fearOfAbandonment",
        value: changed.profile.features.fearOfAbandonment,
        reason: "Нет фактического изменения.",
        occurredAtMinute: 30,
    }),
    "Нельзя создавать запись без изменения значения.",
);
assertThrows(
    () => changeIndividualPersonalityFeature(changed.profile, {
        recordId: "feature-change-old",
        featureId: "fearOfAbandonment",
        value: 20,
        reason: "Событие из прошлого.",
        occurredAtMinute: 19,
    }),
    "Нельзя записывать изменение задним числом относительно профиля.",
);
assertThrows(
    () => changeIndividualPersonalityFeature(profile, {
        recordId: "feature-change-invalid",
        featureId: "fearOfAbandonment",
        value: 101,
        reason: "Некорректное значение.",
        occurredAtMinute: 20,
    }),
    "Значение вне диапазона должно отклоняться.",
);
console.log("Проверка отсутствия изменений, времени и диапазона: OK");

resetPersonalityFeatureHistoryStore();
addCharacterPersonalityFeatureHistoryRecord(changed.record);
const second = changeIndividualPersonalityFeature(changed.profile, {
    recordId: "feature-change-2",
    featureId: "fearOfAbandonment",
    value: Math.max(0, changed.profile.features.fearOfAbandonment - 5),
    reason: "Позднейший опыт.",
    occurredAtMinute: 40,
});
addCharacterPersonalityFeatureHistoryRecord(second.record);
assert(getCharacterPersonalityFeatureHistoryCount("npc-feature-history") === 2, "Обе записи должны сохраниться.");
assert(
    getCharacterPersonalityFeatureHistory("npc-feature-history")[0].id === "feature-change-1",
    "История должна быть хронологической.",
);
assert(
    getCharacterPersonalityFeatureHistoryByFeature("npc-feature-history", "fearOfAbandonment").length === 2,
    "Фильтр по особенности должен возвращать нужные записи.",
);
console.log("Сохранение, хронология и фильтрация истории: OK");

assertThrows(
    () => addCharacterPersonalityFeatureHistoryRecord(changed.record),
    "Повторный ID записи у одного персонажа должен отклоняться.",
);
const copied = getCharacterPersonalityFeatureHistory("npc-feature-history")[0] as {
    current: number;
};
copied.current = 1;
assert(
    getCharacterPersonalityFeatureHistory("npc-feature-history")[0].current === changed.record.current,
    "Изменение возвращённой копии не должно менять хранилище.",
);
console.log("Уникальность ID и защита хранилища от мутаций: OK");

removeCharacterPersonalityFeatureHistory("npc-feature-history");
assert(getCharacterPersonalityFeatureHistoryCount("npc-feature-history") === 0, "История персонажа должна удаляться.");
resetPersonalityFeatureHistoryStore();
assertThrows(
    () => getCharacterPersonalityFeatureHistory(""),
    "Пустой ID персонажа должен отклоняться.",
);
console.log("Удаление и проверка входных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
