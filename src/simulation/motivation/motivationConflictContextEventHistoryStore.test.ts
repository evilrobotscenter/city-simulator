import {
    addCharacterMotivationConflictContextEventHistoryRecord,
    getCharacterMotivationConflictContextEventHistory,
    getCharacterMotivationConflictContextEventHistoryByType,
    getCharacterMotivationConflictContextEventHistoryByEventId,
    getCharacterMotivationConflictContextEventHistoryByFactorId,
    getCharacterMotivationConflictContextEventHistoryCount,
    removeCharacterMotivationConflictContextEventHistory,
    resetMotivationConflictContextEventHistoryStore,
} from "./motivationConflictContextEventHistoryStore";
import type { MotivationConflictContextEventHistoryRecord } from "./motivationConflictContextEventHistory";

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

function record(
    id: string,
    characterId: string,
    eventType: string,
    occurredAtMinute: number,
): MotivationConflictContextEventHistoryRecord {
    return {
        id,
        eventId: `event-${id}`,
        characterId,
        eventType,
        eventDescription: `Событие ${eventType}.`,
        ruleId: `rule-${id}`,
        effect: "add",
        factorId: `factor-${id}`,
        previousFactor: null,
        currentFactor: {
            id: `factor-${id}`,
            conflictRuleId: "career-family",
            impact: 20,
            description: "Тестовый фактор.",
        },
        occurredAtMinute,
    };
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА ИСТОРИИ ОБСТОЯТЕЛЬСТВ ===");
resetMotivationConflictContextEventHistoryStore();

addCharacterMotivationConflictContextEventHistoryRecord(record("later", "npc-1", "work", 20));
addCharacterMotivationConflictContextEventHistoryRecord(record("earlier", "npc-1", "travel", 10));
addCharacterMotivationConflictContextEventHistoryRecord(record("same-time", "npc-1", "work", 20));
addCharacterMotivationConflictContextEventHistoryRecord(record("other", "npc-2", "work", 5));

const history = getCharacterMotivationConflictContextEventHistory("npc-1");
assert(history.length === 3, "История должна содержать записи только указанного персонажа.");
assert(history[0].id === "earlier" && history[1].id === "later" && history[2].id === "same-time", "История должна сортироваться по времени со стабильным порядком равных времён.");
console.log("Хронологический порядок: OK");

assert(
    getCharacterMotivationConflictContextEventHistoryByType("npc-1", "work").length === 2,
    "Фильтр должен возвращать события указанного типа.",
);
console.log("Фильтрация по типу события: OK");

assert(
    getCharacterMotivationConflictContextEventHistoryByEventId("npc-1", "event-later").length === 1 &&
    getCharacterMotivationConflictContextEventHistoryByEventId("npc-1", "event-later")[0].id === "later",
    "Фильтр по ID события должен находить все записи этого события.",
);
console.log("Фильтрация по ID события: OK");

assert(
    getCharacterMotivationConflictContextEventHistoryByFactorId("npc-1", "factor-later").length === 1 &&
    getCharacterMotivationConflictContextEventHistoryByFactorId("npc-1", "factor-later")[0].id === "later",
    "Фильтр по ID фактора должен находить все изменения этого фактора.",
);
console.log("Фильтрация по ID фактора: OK");

assertThrows(
    () => getCharacterMotivationConflictContextEventHistoryByEventId("npc-1", ""),
    "Пустой ID события должен отклоняться.",
);
assertThrows(
    () => getCharacterMotivationConflictContextEventHistoryByFactorId("npc-1", " "),
    "Пустой ID фактора должен отклоняться.",
);
console.log("Валидация фильтров: OK");

assert(
    getCharacterMotivationConflictContextEventHistoryCount("npc-1") === 3 &&
    getCharacterMotivationConflictContextEventHistoryCount("npc-2") === 1,
    "Количество записей должно учитываться отдельно по персонажам.",
);
console.log("Подсчёт и изоляция персонажей: OK");

assertThrows(
    () => addCharacterMotivationConflictContextEventHistoryRecord(record("later", "npc-1", "work", 30)),
    "Повторный ID записи у персонажа должен отклоняться.",
);
console.log("Защита от дублирующихся ID: OK");

const mutable = getCharacterMotivationConflictContextEventHistory("npc-1")[0] as MotivationConflictContextEventHistoryRecord;
if (mutable.currentFactor) {
    mutable.currentFactor.impact = 99;
}
assert(
    getCharacterMotivationConflictContextEventHistory("npc-1")[0].currentFactor?.impact === 20,
    "Изменение возвращённой записи не должно менять хранилище.",
);
console.log("Защита внутреннего хранилища: OK");

removeCharacterMotivationConflictContextEventHistory("npc-1");
assert(
    getCharacterMotivationConflictContextEventHistoryCount("npc-1") === 0 &&
    getCharacterMotivationConflictContextEventHistoryCount("npc-2") === 1,
    "Удаление истории одного персонажа не должно затрагивать остальных.",
);
console.log("Удаление истории персонажа: OK");

assertThrows(
    () => getCharacterMotivationConflictContextEventHistory(""),
    "Пустой ID персонажа должен отклоняться.",
);
console.log("Проверка входных данных: OK");

resetMotivationConflictContextEventHistoryStore();
assert(getCharacterMotivationConflictContextEventHistoryCount("npc-2") === 0, "Сброс должен очищать всё хранилище.");
console.log("Сброс хранилища: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
