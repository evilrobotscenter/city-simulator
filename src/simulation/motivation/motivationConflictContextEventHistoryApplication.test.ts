import {
    applyMotivationConflictContextEventWithHistory,
} from "./motivationConflictContextEventHistoryApplication";
import {
    createMotivationConflictContextEventRuleSet,
} from "./motivationConflictContextEventRules";
import {
    getCharacterMotivationConflictContextFactors,
    resetMotivationConflictContextStore,
} from "./motivationConflictContextStore";
import {
    getCharacterMotivationConflictContextEventHistory,
    getCharacterMotivationConflictContextEventHistoryByEventId,
    getCharacterMotivationConflictContextEventHistoryByFactorId,
    resetMotivationConflictContextEventHistoryStore,
} from "./motivationConflictContextEventHistoryStore";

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

function factor(id: string, impact: number) {
    return {
        id,
        conflictRuleId: "career-family",
        impact,
        description: `Фактор ${id}.`,
    };
}

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ СОБЫТИЙ С ЗАПИСЬЮ ИСТОРИИ ===");
resetMotivationConflictContextStore();
resetMotivationConflictContextEventHistoryStore();

const rules = createMotivationConflictContextEventRuleSet([
    {
        id: "add-overtime",
        eventType: "overtime_started",
        effect: "add",
        factor: factor("overtime", 30),
        description: "Добавить влияние переработок.",
    },
    {
        id: "update-overtime",
        eventType: "overtime_intensified",
        effect: "update",
        factor: factor("overtime", 60),
        description: "Усилить влияние переработок.",
    },
    {
        id: "remove-overtime",
        eventType: "vacation_started",
        effect: "remove",
        factorId: "overtime",
        description: "Убрать влияние переработок.",
    },
]);

const added = applyMotivationConflictContextEventWithHistory(
    "npc-history-1",
    "overtime_started",
    rules,
    {
        eventId: "event-001",
        eventDescription: "Персонаж начал регулярно задерживаться на работе.",
        occurredAtMinute: 100,
    },
);
assert(
    added.records.length === 1 &&
    added.records[0].eventId === "event-001" &&
    added.records[0].effect === "add" &&
    added.records[0].previousFactor === null &&
    added.records[0].currentFactor?.impact === 30,
    "Добавление должно создать запись с ID события и новым снимком.",
);
console.log("История добавления: OK");

assertThrows(
    () => applyMotivationConflictContextEventWithHistory(
        "npc-history-1",
        "overtime_intensified",
        rules,
        {
            eventId: "event-001",
            eventDescription: "Повторная обработка того же события.",
            occurredAtMinute: 150,
        },
    ),
    "Повторное применение того же ID события должно отклоняться.",
);
assert(
    getCharacterMotivationConflictContextFactors("npc-history-1")[0]?.impact === 30 &&
    getCharacterMotivationConflictContextEventHistory("npc-history-1").length === 1,
    "Повторное событие не должно менять факторы или добавлять записи.",
);
console.log("Защита от повторного применения события: OK");

const updated = applyMotivationConflictContextEventWithHistory(
    "npc-history-1",
    "overtime_intensified",
    rules,
    {
        eventId: "event-002",
        eventDescription: "Рабочая нагрузка заметно выросла.",
        occurredAtMinute: 200,
    },
);
assert(
    updated.records[0].previousFactor?.impact === 30 &&
    updated.records[0].currentFactor?.impact === 60,
    "Обновление должно сохранить прежний и новый снимки.",
);
console.log("История обновления: OK");

const removed = applyMotivationConflictContextEventWithHistory(
    "npc-history-1",
    "vacation_started",
    rules,
    {
        eventId: "event-003",
        eventDescription: "Персонаж ушёл в отпуск.",
        occurredAtMinute: 300,
    },
);
assert(
    removed.records[0].previousFactor?.impact === 60 &&
    removed.records[0].currentFactor === null &&
    getCharacterMotivationConflictContextFactors("npc-history-1").length === 0,
    "Удаление должно сохранить прежний фактор и убрать его из активных.",
);
console.log("История удаления: OK");

const history = getCharacterMotivationConflictContextEventHistory("npc-history-1");
assert(
    history.length === 3 &&
    history[0].id === "event-001:add-overtime" &&
    history[1].id === "event-002:update-overtime" &&
    history[2].id === "event-003:remove-overtime",
    "Каждое изменение должно иметь отдельную запись с ID события и правила.",
);
console.log("Отдельные записи и идентификаторы событий: OK");

assert(
    getCharacterMotivationConflictContextEventHistoryByEventId("npc-history-1", "event-002").length === 1 &&
    getCharacterMotivationConflictContextEventHistoryByEventId("npc-history-1", "event-002")[0].effect === "update",
    "Поиск по ID события должен возвращать запись именно этого события.",
);
assert(
    getCharacterMotivationConflictContextEventHistoryByFactorId("npc-history-1", "overtime").length === 3,
    "Поиск по фактору должен возвращать все его изменения.",
);
console.log("Поиск по событию и фактору: OK");

const partialRules = createMotivationConflictContextEventRuleSet([
    {
        id: "first-add",
        eventType: "partial_event",
        effect: "add",
        factor: factor("first", 10),
        description: "Первое правило.",
    },
    {
        id: "second-add",
        eventType: "partial_event",
        effect: "add",
        factor: factor("first", 20),
        description: "Повторное добавление того же ID.",
    },
]);
assertThrows(
    () => applyMotivationConflictContextEventWithHistory(
        "npc-history-2",
        "partial_event",
        partialRules,
        {
            eventId: "event-partial",
            eventDescription: "Событие с конфликтующими правилами.",
            occurredAtMinute: 400,
        },
    ),
    "Ошибка последующего правила должна прерывать обработку.",
);
assert(
    getCharacterMotivationConflictContextEventHistory("npc-history-2").length === 1 &&
    getCharacterMotivationConflictContextEventHistory("npc-history-2")[0].ruleId === "first-add",
    "Успешное предыдущее изменение должно остаться в истории при последующей ошибке.",
);
console.log("История при частичной ошибке: OK");

assertThrows(
    () => applyMotivationConflictContextEventWithHistory(
        "npc-history-3",
        "overtime_started",
        rules,
        {
            eventId: "",
            eventDescription: "Некорректное событие.",
            occurredAtMinute: 1,
        },
    ),
    "Пустой ID события должен отклоняться до изменения факторов.",
);
assert(
    getCharacterMotivationConflictContextFactors("npc-history-3").length === 0,
    "Некорректные данные истории не должны менять факторы.",
);
console.log("Валидация данных события: OK");

resetMotivationConflictContextStore();
resetMotivationConflictContextEventHistoryStore();
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
