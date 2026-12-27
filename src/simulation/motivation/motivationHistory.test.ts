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

console.log("=== ТЕСТЫ ИСТОРИИ ИЗМЕНЕНИЙ МОТИВАЦИЙ ===");

const input = {
    id: "motivation-change-1",
    characterId: "npc-history-1",
    motivationId: "family" as const,
    previous: {
        enabled: false,
        importance: 50,
    },
    current: {
        enabled: true,
        importance: 80,
    },
    reason: "Персонаж решил создать семью после важных отношений.",
    occurredAtMinute: 1250,
};

const record = createMotivationChangeRecord(input);

assert(record.id === input.id, "Запись должна сохранять свой ID.");
assert(record.characterId === input.characterId, "Запись должна сохранять ID персонажа.");
assert(record.motivationId === "family", "Запись должна сохранять ID мотивации.");
assert(
    record.previous.enabled === false &&
    record.previous.importance === 50 &&
    record.current.enabled === true &&
    record.current.importance === 80,
    "Запись должна сохранять прежние и новые настройки.",
);
assert(record.reason === input.reason, "Запись должна сохранять причину.");
assert(record.occurredAtMinute === 1250, "Запись должна сохранять игровое время.");
console.log("Создание и сохранение данных записи: OK");

record.previous.importance = 10;
assert(
    input.previous.importance === 50,
    "Запись не должна ссылаться на исходный объект предыдущих настроек.",
);
record.current.importance = 10;
assert(
    input.current.importance === 80,
    "Запись не должна ссылаться на исходный объект новых настроек.",
);
console.log("Независимость сохранённых настроек: OK");

assertThrows(
    () => createMotivationChangeRecord({ ...input, id: " " }),
    "Пустой ID записи должен отклоняться.",
);
assertThrows(
    () => createMotivationChangeRecord({ ...input, characterId: "" }),
    "Пустой ID персонажа должен отклоняться.",
);
assertThrows(
    () => createMotivationChangeRecord({ ...input, reason: " " }),
    "Пустая причина должна отклоняться.",
);
assertThrows(
    () => createMotivationChangeRecord({ ...input, occurredAtMinute: -1 }),
    "Отрицательное игровое время должно отклоняться.",
);
assertThrows(
    () => createMotivationChangeRecord({
        ...input,
        current: { enabled: true, importance: 101 },
    }),
    "Важность за пределами диапазона должна отклоняться.",
);
assertThrows(
    () => createMotivationChangeRecord({
        ...input,
        previous: { enabled: false, importance: Number.NaN },
    }),
    "Некорректная прежняя важность должна отклоняться.",
);
assertThrows(
    () => createMotivationChangeRecord({
        ...input,
        current: { ...input.previous },
    }),
    "Одинаковые прежние и новые настройки не должны считаться изменением.",
);
console.log("Проверка некорректных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
