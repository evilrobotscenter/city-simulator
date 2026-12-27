import {
    addCharacterMotivationHistoryRecord,
    getCharacterMotivationHistory,
    getCharacterMotivationHistoryByMotivation,
    getCharacterMotivationHistoryCount,
    removeCharacterMotivationHistory,
    resetMotivationHistoryStore,
} from "./motivationHistoryStore";
import {
    createMotivationChangeRecord,
} from "./motivationHistory";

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

function makeRecord(
    id: string,
    characterId: string,
    motivationId: "family" | "career",
    occurredAtMinute: number,
) {
    return createMotivationChangeRecord({
        id,
        characterId,
        motivationId,
        previous: { enabled: false, importance: 40 },
        current: { enabled: true, importance: 70 },
        reason: `Причина изменения ${id}.`,
        occurredAtMinute,
    });
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА ИСТОРИИ МОТИВАЦИЙ ===");

resetMotivationHistoryStore();

addCharacterMotivationHistoryRecord(
    makeRecord("history-late", "npc-history-store-1", "family", 300),
);
addCharacterMotivationHistoryRecord(
    makeRecord("history-early", "npc-history-store-1", "career", 100),
);
addCharacterMotivationHistoryRecord(
    makeRecord("history-middle", "npc-history-store-1", "family", 200),
);
addCharacterMotivationHistoryRecord(
    makeRecord("history-other", "npc-history-store-2", "family", 50),
);

assert(
    getCharacterMotivationHistoryCount("npc-history-store-1") === 3,
    "Хранилище должно считать записи конкретного персонажа.",
);
assert(
    getCharacterMotivationHistoryCount("npc-history-store-2") === 1,
    "Истории разных персонажей должны быть изолированы.",
);
console.log("Сохранение и изоляция историй персонажей: OK");

const history = getCharacterMotivationHistory("npc-history-store-1");
assert(
    history.length === 3 &&
    history[0].id === "history-early" &&
    history[1].id === "history-middle" &&
    history[2].id === "history-late",
    "Полная история должна возвращаться по возрастанию игрового времени.",
);
console.log("Хронологический порядок: OK");

const familyHistory = getCharacterMotivationHistoryByMotivation(
    "npc-history-store-1",
    "family",
);
assert(
    familyHistory.length === 2 &&
    familyHistory[0].id === "history-middle" &&
    familyHistory[1].id === "history-late",
    "Фильтр должен возвращать только записи указанной мотивации.",
);
console.log("Фильтрация по мотивации: OK");

assertThrows(
    () => addCharacterMotivationHistoryRecord(
        makeRecord("history-early", "npc-history-store-1", "family", 400),
    ),
    "Повторный ID записи у одного персонажа должен отклоняться.",
);
addCharacterMotivationHistoryRecord(
    makeRecord("history-early", "npc-history-store-2", "family", 400),
);
assert(
    getCharacterMotivationHistoryCount("npc-history-store-2") === 2,
    "Одинаковый ID записи у разных персонажей допустим.",
);
console.log("Проверка уникальности ID внутри персонажа: OK");

const mutableRecord = makeRecord(
    "history-copy",
    "npc-history-store-3",
    "career",
    500,
);
addCharacterMotivationHistoryRecord(mutableRecord);
mutableRecord.current.importance = 5;

const storedRecord = getCharacterMotivationHistory("npc-history-store-3")[0];
assert(
    storedRecord.current.importance === 70,
    "Изменение исходной записи не должно менять сохранённую историю.",
);
(storedRecord as { current: { enabled: boolean; importance: number } }).current.importance = 1;
assert(
    getCharacterMotivationHistory("npc-history-store-3")[0].current.importance === 70,
    "Изменение полученной копии не должно менять хранилище.",
);
console.log("Защита сохранённых записей от внешней мутации: OK");

removeCharacterMotivationHistory("npc-history-store-1");
assert(
    getCharacterMotivationHistoryCount("npc-history-store-1") === 0 &&
    getCharacterMotivationHistoryCount("npc-history-store-2") === 2,
    "Удаление истории одного персонажа не должно затрагивать остальных.",
);
console.log("Удаление истории персонажа: OK");

resetMotivationHistoryStore();
assert(
    getCharacterMotivationHistoryCount("npc-history-store-2") === 0,
    "Сброс должен очищать всё хранилище.",
);
console.log("Полный сброс хранилища: OK");

assertThrows(
    () => getCharacterMotivationHistory(""),
    "Пустой ID персонажа должен отклоняться.",
);
assertThrows(
    () => getCharacterMotivationHistoryByMotivation(
        "npc-history-store-1",
        "unknown" as never,
    ),
    "Неизвестная мотивация в фильтре должна отклоняться.",
);
console.log("Проверка некорректных запросов: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
