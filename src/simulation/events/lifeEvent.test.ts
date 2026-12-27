import {
    createLifeEvent,
    type LifeEventInput,
} from "./lifeEvent";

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

function makeInput(overrides: Partial<LifeEventInput> = {}): LifeEventInput {
    return {
        id: "event-marriage-001",
        type: "marriage",
        occurredAtMinute: 1250,
        participantIds: ["npc-anna", "npc-boris"],
        locationId: "registry-office",
        source: "simulation",
        description: "Анна и Борис заключили брак.",
        details: {
            ceremonyType: "civil",
            witnesses: 2,
            wasCelebrated: true,
            note: null,
        },
        ...overrides,
    };
}

console.log("=== ТЕСТЫ МОДЕЛИ ЖИЗНЕННОГО СОБЫТИЯ ===");

const event = createLifeEvent(makeInput());
assert(
    event.id === "event-marriage-001" &&
        event.status === "active" &&
        event.type === "marriage" &&
        event.occurredAtMinute === 1250,
    "Основные данные события должны сохраняться.",
);
console.log("Основные поля события: OK");

assert(
    event.participantIds.length === 2 &&
        event.participantIds[0] === "npc-anna" &&
        event.locationId === "registry-office",
    "Участники и место события должны сохраняться.",
);
console.log("Участники и место: OK");

assert(
    event.details.ceremonyType === "civil" &&
        event.details.witnesses === 2 &&
        event.details.wasCelebrated === true &&
        event.details.note === null,
    "Дополнительные скалярные данные должны сохраняться.",
);
console.log("Дополнительные данные: OK");

const trimmed = createLifeEvent(makeInput({
    id: " event-trim ",
    participantIds: [" npc-one ", " npc-two "],
    locationId: " park ",
    description: " Описание события ",
}));
assert(
    trimmed.id === "event-trim" &&
        trimmed.participantIds[0] === "npc-one" &&
        trimmed.locationId === "park" &&
        trimmed.description === "Описание события",
    "Строковые идентификаторы и описание должны нормализоваться.",
);
console.log("Нормализация строк: OK");

assertThrows(
    () => createLifeEvent(makeInput({ id: " " })),
    "Пустой ID события должен отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ type: "unknown" as never })),
    "Неизвестный тип события должен отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ occurredAtMinute: -1 })),
    "Отрицательное игровое время должно отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ occurredAtMinute: 1.5 })),
    "Дробное игровое время должно отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ participantIds: [] })),
    "Событие без участников должно отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ participantIds: ["npc-one", "npc-one"] })),
    "Повторяющиеся участники должны отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ participantIds: ["npc-one", " "] })),
    "Пустой ID участника должен отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ locationId: " " })),
    "Пустой ID места должен отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ source: "unknown" as never })),
    "Неизвестный источник должен отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({ description: " " })),
    "Пустое описание должно отклоняться.",
);
console.log("Валидация обязательных полей: OK");

assertThrows(
    () => createLifeEvent(makeInput({ details: [] as never })),
    "Массив вместо объекта дополнительных данных должен отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({
        details: { invalid: { nested: true } as never },
    })),
    "Вложенные объекты в дополнительных данных должны отклоняться.",
);
assertThrows(
    () => createLifeEvent(makeInput({
        details: { invalid: Number.NaN },
    })),
    "Неконечные числовые значения должны отклоняться.",
);
console.log("Валидация дополнительных данных: OK");

const originalDetails = { witnesses: 2 };
const copied = createLifeEvent(makeInput({ details: originalDetails }));
originalDetails.witnesses = 99;
assert(
    copied.details.witnesses === 2,
    "Событие не должно зависеть от исходного объекта дополнительных данных.",
);
assertThrows(
    () => createLifeEvent(makeInput({
        participantIds: ["npc-one", "npc-one"],
    })),
    "Проверка уникальности участников должна работать независимо от остальных полей.",
);
console.log("Независимость копии данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
