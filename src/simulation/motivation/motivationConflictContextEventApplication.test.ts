import {
    applyMotivationConflictContextEvent,
} from "./motivationConflictContextEventApplication";
import {
    createMotivationConflictContextEventRuleSet,
} from "./motivationConflictContextEventRules";
import {
    getCharacterMotivationConflictContextFactors,
    resetMotivationConflictContextStore,
} from "./motivationConflictContextStore";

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

console.log("=== ТЕСТЫ ПРИМЕНЕНИЯ СОБЫТИЙ К ОБСТОЯТЕЛЬСТВАМ КОНФЛИКТОВ ===");

resetMotivationConflictContextStore();

const rules = createMotivationConflictContextEventRuleSet([
    {
        id: "add-overtime",
        eventType: "overtime_started",
        effect: "add",
        factor: factor("overtime", 30),
        description: "Начались переработки.",
    },
    {
        id: "increase-overtime",
        eventType: "overtime_intensified",
        effect: "update",
        factor: factor("overtime", 55),
        description: "Переработки стали интенсивнее.",
    },
    {
        id: "end-overtime",
        eventType: "vacation_started",
        effect: "remove",
        factorId: "overtime",
        description: "Отпуск завершил действие переработок.",
    },
]);

const added = applyMotivationConflictContextEvent(
    "npc-event-1",
    "overtime_started",
    rules,
);
assert(
    added.appliedRules.length === 1 &&
    added.appliedRules[0].effect === "add" &&
    added.factors.length === 1 &&
    added.factors[0].impact === 30,
    "Событие должно добавлять новый фактор персонажу.",
);
console.log("Добавление фактора по событию: OK");

const updated = applyMotivationConflictContextEvent(
    "npc-event-1",
    "overtime_intensified",
    rules,
);
assert(
    updated.appliedRules[0].effect === "update" &&
    updated.factors.length === 1 &&
    updated.factors[0].impact === 55,
    "Событие должно обновлять существующий фактор.",
);
console.log("Обновление фактора по событию: OK");

const removed = applyMotivationConflictContextEvent(
    "npc-event-1",
    "vacation_started",
    rules,
);
assert(
    removed.appliedRules[0].effect === "remove" &&
    removed.factors.length === 0,
    "Событие должно удалять фактор.",
);
console.log("Удаление фактора по событию: OK");

applyMotivationConflictContextEvent("npc-event-2", "overtime_started", rules);
assert(
    getCharacterMotivationConflictContextFactors("npc-event-1").length === 0 &&
    getCharacterMotivationConflictContextFactors("npc-event-2").length === 1,
    "Применение события должно затрагивать только указанного персонажа.",
);
console.log("Изоляция персонажей: OK");

const noRules = applyMotivationConflictContextEvent(
    "npc-event-3",
    "unregistered_event",
    rules,
);
assert(
    noRules.appliedRules.length === 0 && noRules.factors.length === 0,
    "Событие без подходящих правил не должно менять хранилище.",
);
console.log("Событие без подходящих правил: OK");

const duplicateAddRules = createMotivationConflictContextEventRuleSet([
    {
        id: "duplicate-add-1",
        eventType: "duplicate_add",
        effect: "add",
        factor: factor("same-factor", 10),
        description: "Первое добавление.",
    },
    {
        id: "duplicate-add-2",
        eventType: "duplicate_add",
        effect: "add",
        factor: factor("same-factor", 20),
        description: "Повторное добавление.",
    },
]);
assertThrows(
    () => applyMotivationConflictContextEvent(
        "npc-event-4",
        "duplicate_add",
        duplicateAddRules,
    ),
    "Повторное добавление существующего ID должно сообщать об ошибке.",
);
assert(
    getCharacterMotivationConflictContextFactors("npc-event-4").length === 1,
    "При ошибке последующего правила уже применённое изменение не откатывается.",
);
console.log("Обработка конфликта правил: OK");

const missingUpdateRules = createMotivationConflictContextEventRuleSet([
    {
        id: "missing-update",
        eventType: "missing_update",
        effect: "update",
        factor: factor("absent", 20),
        description: "Обновление отсутствующего фактора.",
    },
]);
assertThrows(
    () => applyMotivationConflictContextEvent(
        "npc-event-5",
        "missing_update",
        missingUpdateRules,
    ),
    "Обновление отсутствующего фактора должно сообщать об ошибке.",
);

const missingRemoveRules = createMotivationConflictContextEventRuleSet([
    {
        id: "missing-remove",
        eventType: "missing_remove",
        effect: "remove",
        factorId: "absent",
        description: "Удаление отсутствующего фактора.",
    },
]);
assertThrows(
    () => applyMotivationConflictContextEvent(
        "npc-event-5",
        "missing_remove",
        missingRemoveRules,
    ),
    "Удаление отсутствующего фактора должно сообщать об ошибке.",
);
console.log("Проверка отсутствующих факторов: OK");

assertThrows(
    () => applyMotivationConflictContextEvent("", "overtime_started", rules),
    "Пустой ID персонажа должен отклоняться.",
);
assertThrows(
    () => applyMotivationConflictContextEvent("npc-event-1", "", rules),
    "Пустой тип события должен отклоняться.",
);
console.log("Проверка некорректных входных данных: OK");

resetMotivationConflictContextStore();
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
