import {
    applyMotivationEventRuleWithHistory,
} from "./motivationEventRuleHistory";
import {
    createIndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    createMotivationEventRule,
} from "./motivationEventRules";

function assert(condition: boolean, message: string): void {
    if (!condition) {
        throw new Error(message);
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

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ ПРАВИЛ С ИСТОРИЕЙ ===");

const profile = createIndividualMotivationsProfile("npc-history-1", {
    romanticPartnership: { enabled: true, importance: 35 },
});

const rule = createMotivationEventRule({
    id: "relationship-event",
    eventType: "serious_relationship_started",
    motivationId: "romanticPartnership",
    importanceDelta: 25,
    activationEffect: "preserve",
    description: "Начало серьёзных отношений усиливает значимость партнёрства.",
});

const result = applyMotivationEventRuleWithHistory(profile, rule, {
    recordId: "history-1",
    eventDescription: "Персонаж начал серьёзные отношения с другим жителем города.",
    occurredAtMinute: 1200,
});

assert(result.changed, "Результат должен указывать на изменение.");
assert(result.profile.motivations.romanticPartnership.importance === 60, "Профиль должен получить новую важность.");
assert(result.record !== null, "При изменении должна создаваться запись.");
assert(result.record?.id === "history-1", "ID записи должен совпадать с переданным.");
assert(result.record?.characterId === "npc-history-1", "Запись должна ссылаться на нужного NPC.");
assert(result.record?.motivationId === "romanticPartnership", "Запись должна ссылаться на нужную мотивацию.");
assert(result.record?.previous.importance === 35, "Запись должна хранить предыдущее значение.");
assert(result.record?.current.importance === 60, "Запись должна хранить новое значение.");
assert(result.record !== null && result.record.reason.includes("serious_relationship_started"), "Причина должна содержать тип события.");
assert(result.record !== null && result.record.reason.includes("начал серьёзные отношения"), "Причина должна содержать описание события.");
assert(result.record?.occurredAtMinute === 1200, "Запись должна хранить игровое время.");
assert(profile.motivations.romanticPartnership.importance === 35, "Исходный профиль не должен измениться.");
console.log("Изменение профиля и создание подробной записи: OK");

const neutralRule = createMotivationEventRule({
    id: "neutral-event",
    eventType: "neutral_event",
    motivationId: "romanticPartnership",
    importanceDelta: 0,
    activationEffect: "preserve",
    description: "Нейтральное событие.",
});

const unchanged = applyMotivationEventRuleWithHistory(profile, neutralRule, {
    recordId: "history-should-not-exist",
    eventDescription: "Событие не повлияло на мотивацию.",
    occurredAtMinute: 1300,
});
assert(!unchanged.changed, "Нейтральное правило не должно менять настройки.");
assert(unchanged.record === null, "Для отсутствующего изменения запись не создаётся.");
assert(unchanged.profile === profile, "При отсутствии изменения возвращается исходный профиль.");
console.log("Отсутствие фиктивной записи истории: OK");

const enablingRule = createMotivationEventRule({
    id: "parenthood-enabled",
    eventType: "child-born",
    motivationId: "parenthood",
    importanceDelta: 15,
    activationEffect: "enable",
    description: "Рождение ребёнка активирует мотивацию родительства.",
});
const disabledProfile = createIndividualMotivationsProfile("npc-history-2");
const enabledResult = applyMotivationEventRuleWithHistory(disabledProfile, enablingRule, {
    recordId: "history-2",
    eventDescription: "У персонажа родился ребёнок.",
    occurredAtMinute: 2000,
});
assert(enabledResult.record !== null, "Включение мотивации должно фиксироваться.");
assert(enabledResult.record?.previous.enabled === false, "История должна хранить прежнюю активность.");
assert(enabledResult.record?.current.enabled === true, "История должна хранить новую активность.");
console.log("Фиксация включения выключенной мотивации: OK");

assertThrows(
    () => applyMotivationEventRuleWithHistory(profile, rule, {
        recordId: "",
        eventDescription: "Описание",
        occurredAtMinute: 1,
    }),
    "Пустой ID записи должен отклоняться.",
);
assertThrows(
    () => applyMotivationEventRuleWithHistory(profile, rule, {
        recordId: "history-invalid",
        eventDescription: " ",
        occurredAtMinute: 1,
    }),
    "Пустое описание события должно отклоняться.",
);
assertThrows(
    () => applyMotivationEventRuleWithHistory(profile, rule, {
        recordId: "history-invalid-time",
        eventDescription: "Описание",
        occurredAtMinute: -1,
    }),
    "Отрицательное игровое время должно отклоняться.",
);
console.log("Проверка некорректных данных события: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
