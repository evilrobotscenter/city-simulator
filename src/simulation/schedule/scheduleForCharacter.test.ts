import {
    clearSchedules,
    registerSchedule,
} from "./scheduleStore";

import {
    getScheduledActivityForCharacter,
} from "./scheduleForCharacter";

console.log("=== ТЕСТЫ ПОЛУЧЕНИЯ ЗАНЯТИЯ ПЕРСОНАЖА ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

clearSchedules();

registerSchedule("character-1", [
    {
        id: "work",
        type: "work",
        days: ["monday"],
        startMinuteOfDay: 9 * 60,
        durationMinutes: 8 * 60,
        priority: 80,
        flexibility: 10,
        targetLocationId: "office",
    },
]);

const active = getScheduledActivityForCharacter(
    "character-1",
    { year: 2026, month: 1, day: 5 },
    { hour: 10, minute: 0 },
);

assert(
    active?.entry.id === "work",
    "Должно возвращаться занятие из расписания указанного персонажа.",
);

assert(
    active.elapsedMinutes === 60 &&
    active.remainingMinutes === 420,
    "Должны возвращаться корректные прошедшее и оставшееся время.",
);
console.log("Получение занятия персонажа: OK");

const inactive = getScheduledActivityForCharacter(
    "character-1",
    { year: 2026, month: 1, day: 5 },
    { hour: 8, minute: 0 },
);

assert(
    inactive === undefined,
    "Если у персонажа сейчас нет занятия, результат должен быть undefined.",
);
console.log("Отсутствие активного занятия: OK");

const noSchedule = getScheduledActivityForCharacter(
    "character-without-schedule",
    { year: 2026, month: 1, day: 5 },
    { hour: 10, minute: 0 },
);

assert(
    noSchedule === undefined,
    "Для персонажа без расписания результат должен быть undefined.",
);
console.log("Персонаж без расписания: OK");

clearSchedules();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
