import {
    applyMotivationEventRuleAndStoreHistory,
} from "./motivationEventRuleHistoryStore";
import {
    createIndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    getCharacterMotivationHistory,
    getCharacterMotivationHistoryCount,
    resetMotivationHistoryStore,
} from "./motivationHistoryStore";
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

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ ПРАВИЛ С СОХРАНЕНИЕМ ИСТОРИИ ===");

resetMotivationHistoryStore();

const profile = createIndividualMotivationsProfile("npc-store-1", {
    romanticPartnership: { enabled: true, importance: 40 },
});

const rule = createMotivationEventRule({
    id: "relationship-started",
    eventType: "relationship_started",
    motivationId: "romanticPartnership",
    importanceDelta: 20,
    activationEffect: "preserve",
    description: "Начало отношений усиливает значимость партнёрства.",
});

const result = applyMotivationEventRuleAndStoreHistory(profile, rule, {
    recordId: "stored-history-1",
    eventDescription: "Персонаж начал отношения.",
    occurredAtMinute: 1500,
});

assert(result.changed, "Правило должно изменить профиль.");
assert(result.record !== null, "При изменении должна создаваться запись.");
assert(result.profile.motivations.romanticPartnership.importance === 60, "Должна вернуться обновлённая важность.");
assert(getCharacterMotivationHistoryCount("npc-store-1") === 1, "Запись должна сохраниться в хранилище.");

const history = getCharacterMotivationHistory("npc-store-1");
assert(history.length === 1, "История должна содержать одну запись.");
assert(history[0].id === "stored-history-1", "В хранилище должна попасть созданная запись.");
assert(history[0].current.importance === 60, "В хранилище должны сохраниться новые настройки.");
assert(profile.motivations.romanticPartnership.importance === 40, "Исходный профиль не должен измениться.");
console.log("Изменение профиля и сохранение записи: OK");

const neutralRule = createMotivationEventRule({
    id: "neutral-rule",
    eventType: "neutral_event",
    motivationId: "romanticPartnership",
    importanceDelta: 0,
    activationEffect: "preserve",
    description: "Не влияет на мотивацию.",
});

const unchanged = applyMotivationEventRuleAndStoreHistory(profile, neutralRule, {
    recordId: "not-stored",
    eventDescription: "Нейтральное событие.",
    occurredAtMinute: 1600,
});

assert(!unchanged.changed, "Нейтральное правило не должно менять профиль.");
assert(unchanged.record === null, "При отсутствии изменений запись не создаётся.");
assert(getCharacterMotivationHistoryCount("npc-store-1") === 1, "Нейтральное событие не должно добавлять запись.");
console.log("Отсутствие фиктивной записи в хранилище: OK");

assertThrows(
    () => applyMotivationEventRuleAndStoreHistory(profile, rule, {
        recordId: "stored-history-1",
        eventDescription: "Повторная запись с тем же ID.",
        occurredAtMinute: 1700,
    }),
    "Повторный ID записи должен отклоняться хранилищем.",
);
assert(getCharacterMotivationHistoryCount("npc-store-1") === 1, "Дубликат не должен менять историю.");
console.log("Защита от повторного ID записи: OK");

resetMotivationHistoryStore();
assert(getCharacterMotivationHistoryCount("npc-store-1") === 0, "Сброс должен очищать историю.");
console.log("Сброс хранилища после тестов: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
