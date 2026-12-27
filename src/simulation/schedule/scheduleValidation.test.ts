import {
    validateScheduleEntry,
    validateWeeklySchedule,
} from "./scheduleValidation";

import type {
    ScheduleEntry,
} from "./types";

function assert(
    condition: boolean,
    message: string,
): void {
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

console.log("=== ТЕСТЫ ОСНОВЫ СИСТЕМЫ РАСПИСАНИЙ ===");

const workSchedule: ScheduleEntry = {
    id: "weekday_work",
    type: "work",
    days: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
    ],
    startMinuteOfDay: 9 * 60,
    durationMinutes: 8 * 60,
    priority: 90,
    flexibility: 15,
    targetLocationId: "office",
};

validateScheduleEntry(workSchedule);
console.log("Обычная запись рабочего расписания: OK");

const overnightSleep: ScheduleEntry = {
    id: "night_sleep",
    type: "sleep",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    startMinuteOfDay: 23 * 60,
    durationMinutes: 8 * 60,
    priority: 100,
    flexibility: 10,
};

validateScheduleEntry(overnightSleep);
console.log("Запись сна, пересекающая полночь: OK");

validateWeeklySchedule([
    workSchedule,
    overnightSleep,
]);
console.log("Проверка недельного расписания: OK");

assertThrows(
    () => validateWeeklySchedule([
        workSchedule,
        { ...workSchedule },
    ]),
    "Повторяющиеся ID записей должны отклоняться.",
);

assertThrows(
    () => validateScheduleEntry({
        ...workSchedule,
        days: [],
    }),
    "Пустой список дней должен отклоняться.",
);

assertThrows(
    () => validateScheduleEntry({
        ...workSchedule,
        startMinuteOfDay: 1440,
    }),
    "Время за пределами суток должно отклоняться.",
);

assertThrows(
    () => validateScheduleEntry({
        ...workSchedule,
        durationMinutes: 0,
    }),
    "Нулевая продолжительность должна отклоняться.",
);

assertThrows(
    () => validateScheduleEntry({
        ...workSchedule,
        priority: 101,
    }),
    "Приоритет выше 100 должен отклоняться.",
);

assertThrows(
    () => validateScheduleEntry({
        ...workSchedule,
        flexibility: -1,
    }),
    "Отрицательная гибкость должна отклоняться.",
);

assertThrows(
    () => validateScheduleEntry({
        ...workSchedule,
        days: ["monday", "monday"],
    }),
    "Повторяющиеся дни должны отклоняться.",
);

console.log("Проверка некорректных данных: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
