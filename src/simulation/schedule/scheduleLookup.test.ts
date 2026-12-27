import {
    findActiveScheduleEntry,
} from "./scheduleLookup";

import type {
    ScheduleEntry,
} from "./types";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ПОИСКА ЗАНЯТИЙ ПО РАСПИСАНИЮ ===");

const schedule: ScheduleEntry[] = [
    {
        id: "work",
        type: "work",
        days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
        startMinuteOfDay: 9 * 60,
        durationMinutes: 8 * 60,
        priority: 80,
        flexibility: 10,
        targetLocationId: "office",
    },
    {
        id: "sleep",
        type: "sleep",
        days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
        startMinuteOfDay: 23 * 60,
        durationMinutes: 8 * 60,
        priority: 100,
        flexibility: 5,
    },
    {
        id: "lunch",
        type: "meal",
        days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
        startMinuteOfDay: 13 * 60,
        durationMinutes: 60,
        priority: 90,
        flexibility: 20,
    },
];

const work = findActiveScheduleEntry(
    schedule,
    { year: 2026, month: 1, day: 5 },
    { hour: 10, minute: 30 },
);

assert(
    work?.entry.id === "work",
    "В рабочее время должно находиться занятие работы.",
);
assert(
    work.elapsedMinutes === 90 && work.remainingMinutes === 390,
    "Должны правильно рассчитываться прошедшее и оставшееся время.",
);
console.log("Поиск обычного занятия: OK");

const lunch = findActiveScheduleEntry(
    schedule,
    { year: 2026, month: 1, day: 5 },
    { hour: 13, minute: 30 },
);

assert(
    lunch?.entry.id === "lunch",
    "При пересечении занятий должен побеждать более высокий приоритет.",
);
console.log("Приоритет пересекающихся занятий: OK");

const nightSleep = findActiveScheduleEntry(
    schedule,
    { year: 2026, month: 1, day: 6 },
    { hour: 2, minute: 0 },
);

assert(
    nightSleep?.entry.id === "sleep",
    "Сон должен находиться после полуночи.",
);
assert(
    nightSleep.isOvernightContinuation,
    "Продолжение сна должно отмечаться как переход через полночь.",
);
assert(
    nightSleep.scheduledWeekday === "monday",
    "Продолжение должно относиться к дню начала сна.",
);
assert(
    nightSleep.elapsedMinutes === 180 &&
    nightSleep.remainingMinutes === 300,
    "Время ночного занятия должно рассчитываться корректно.",
);
console.log("Продолжение занятия после полуночи: OK");

const noActivity = findActiveScheduleEntry(
    schedule,
    { year: 2026, month: 1, day: 5 },
    { hour: 8, minute: 0 },
);

assert(
    noActivity === undefined,
    "Если активного занятия нет, результат должен быть undefined.",
);
console.log("Отсутствие активного занятия: OK");

const tieSchedule: ScheduleEntry[] = [
    {
        id: "earlier",
        type: "leisure",
        days: ["monday"],
        startMinuteOfDay: 9 * 60,
        durationMinutes: 120,
        priority: 50,
        flexibility: 50,
    },
    {
        id: "later",
        type: "social",
        days: ["monday"],
        startMinuteOfDay: 9 * 60 + 30,
        durationMinutes: 120,
        priority: 50,
        flexibility: 50,
    },
];

const tieResult = findActiveScheduleEntry(
    tieSchedule,
    { year: 2026, month: 1, day: 5 },
    { hour: 10, minute: 0 },
);

assert(
    tieResult?.entry.id === "later",
    "При равном приоритете должно выбираться занятие, начавшееся позднее.",
);
console.log("Разрешение равного приоритета: OK");

assertThrows(
    () => findActiveScheduleEntry(
        schedule,
        { year: 2026, month: 1, day: 5 },
        { hour: 24, minute: 0 },
    ),
    "Некорректное время должно отклоняться.",
);

assertThrows(
    () => findActiveScheduleEntry(
        [{
            ...schedule[0],
            durationMinutes: 0,
        }],
        { year: 2026, month: 1, day: 5 },
        { hour: 10, minute: 0 },
    ),
    "Некорректное расписание должно отклоняться.",
);
console.log("Проверка некорректных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
