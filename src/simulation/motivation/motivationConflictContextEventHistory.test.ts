import {
    createMotivationConflictContextEventHistoryRecord,
} from "./motivationConflictContextEventHistory";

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

console.log("=== ТЕСТЫ МОДЕЛИ ИСТОРИИ ИЗМЕНЕНИЙ ОБСТОЯТЕЛЬСТВ ===");

const added = createMotivationConflictContextEventHistoryRecord({
    id: "record-add",
    eventId: "event-add",
    characterId: "npc-1",
    eventType: "overtime_started",
    eventDescription: "Персонаж начал регулярно задерживаться на работе.",
    ruleId: "add-overtime",
    effect: "add",
    factorId: "overtime",
    previousFactor: null,
    currentFactor: factor("overtime", 30),
    occurredAtMinute: 120,
});
assert(added.eventId === "event-add", "ID игрового события должен сохраняться в записи.");
assert(added.previousFactor === null && added.currentFactor?.impact === 30, "Добавление должно хранить только новый снимок.");
console.log("Снимок добавления и ID события: OK");

const updated = createMotivationConflictContextEventHistoryRecord({
    id: "record-update",
    eventId: "event-update",
    characterId: "npc-1",
    eventType: "overtime_intensified",
    eventDescription: "Рабочая нагрузка выросла.",
    ruleId: "update-overtime",
    effect: "update",
    factorId: "overtime",
    previousFactor: factor("overtime", 30),
    currentFactor: factor("overtime", 55),
    occurredAtMinute: 180,
});
assert(updated.previousFactor?.impact === 30 && updated.currentFactor?.impact === 55, "Обновление должно хранить оба снимка.");
console.log("Снимок обновления: OK");

const removed = createMotivationConflictContextEventHistoryRecord({
    id: "record-remove",
    eventId: "event-remove",
    characterId: "npc-1",
    eventType: "vacation_started",
    eventDescription: "Персонаж ушёл в отпуск.",
    ruleId: "remove-overtime",
    effect: "remove",
    factorId: "overtime",
    previousFactor: factor("overtime", 55),
    currentFactor: null,
    occurredAtMinute: 240,
});
assert(removed.previousFactor?.impact === 55 && removed.currentFactor === null, "Удаление должно хранить только прежний снимок.");
console.log("Снимок удаления: OK");

const source = factor("safe", 10);
const copied = createMotivationConflictContextEventHistoryRecord({
    id: "record-copy",
    eventId: "event-copy",
    characterId: "npc-2",
    eventType: "test",
    eventDescription: "Проверка копирования.",
    ruleId: "add-safe",
    effect: "add",
    factorId: "safe",
    previousFactor: null,
    currentFactor: source,
    occurredAtMinute: 0,
});
source.impact = 90;
assert(copied.currentFactor?.impact === 10, "Запись не должна хранить ссылку на входной фактор.");
console.log("Независимость снимков: OK");

assertThrows(() => createMotivationConflictContextEventHistoryRecord({
    id: "bad-add",
    eventId: "event-bad-add",
    characterId: "npc-1",
    eventType: "test",
    eventDescription: "Некорректное добавление.",
    ruleId: "bad",
    effect: "add",
    factorId: "x",
    previousFactor: factor("x", 1),
    currentFactor: factor("x", 2),
    occurredAtMinute: 1,
}), "Добавление с прежним фактором должно отклоняться.");

assertThrows(() => createMotivationConflictContextEventHistoryRecord({
    id: "bad-update",
    eventId: "event-bad-update",
    characterId: "npc-1",
    eventType: "test",
    eventDescription: "Некорректное обновление.",
    ruleId: "bad",
    effect: "update",
    factorId: "x",
    previousFactor: null,
    currentFactor: factor("x", 2),
    occurredAtMinute: 1,
}), "Обновление без прежнего фактора должно отклоняться.");

assertThrows(() => createMotivationConflictContextEventHistoryRecord({
    id: "bad-id",
    eventId: "event-bad-id",
    characterId: "npc-1",
    eventType: "test",
    eventDescription: "Несовпадающий ID.",
    ruleId: "bad",
    effect: "add",
    factorId: "x",
    previousFactor: null,
    currentFactor: factor("y", 2),
    occurredAtMinute: 1,
}), "Несовпадающий ID фактора должен отклоняться.");

assertThrows(() => createMotivationConflictContextEventHistoryRecord({
    id: "bad-time",
    eventId: "event-bad-time",
    characterId: "npc-1",
    eventType: "test",
    eventDescription: "Отрицательное время.",
    ruleId: "bad",
    effect: "add",
    factorId: "x",
    previousFactor: null,
    currentFactor: factor("x", 2),
    occurredAtMinute: -1,
}), "Отрицательное игровое время должно отклоняться.");

assertThrows(() => createMotivationConflictContextEventHistoryRecord({
    id: "bad-event-id",
    eventId: " ",
    characterId: "npc-1",
    eventType: "test",
    eventDescription: "Пустой ID события.",
    ruleId: "bad",
    effect: "add",
    factorId: "x",
    previousFactor: null,
    currentFactor: factor("x", 2),
    occurredAtMinute: 1,
}), "Пустой ID игрового события должен отклоняться.");
console.log("Проверка некорректных записей: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
