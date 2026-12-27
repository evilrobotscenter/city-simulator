import type {
    Weekday,
} from "../time/types";

import type {
    ScheduleEntry,
    ScheduledActivityType,
    WeeklySchedule,
} from "./types";

const VALID_WEEKDAYS: Weekday[] = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];

const VALID_ACTIVITY_TYPES: ScheduledActivityType[] = [
    "work",
    "study",
    "meal",
    "sleep",
    "exercise",
    "leisure",
    "social",
    "personal",
    "custom",
];

/** Проверяет одну запись расписания и выбрасывает понятную ошибку при некорректных данных. */
export function validateScheduleEntry(
    entry: ScheduleEntry,
): void {
    if (!entry.id.trim()) {
        throw new Error("У записи расписания должен быть ID.");
    }

    if (!VALID_ACTIVITY_TYPES.includes(entry.type)) {
        throw new Error("Неизвестный тип занятия в расписании.");
    }

    if (entry.days.length === 0) {
        throw new Error("У записи расписания должен быть хотя бы один день недели.");
    }

    const uniqueDays = new Set(entry.days);

    if (uniqueDays.size !== entry.days.length) {
        throw new Error("Дни недели в одной записи не должны повторяться.");
    }

    for (const day of entry.days) {
        if (!VALID_WEEKDAYS.includes(day)) {
            throw new Error("В расписании указан неизвестный день недели.");
        }
    }

    if (
        !Number.isInteger(entry.startMinuteOfDay) ||
        entry.startMinuteOfDay < 0 ||
        entry.startMinuteOfDay >= 1440
    ) {
        throw new Error("Время начала должно быть от 0 до 1439 минут.");
    }

    if (
        !Number.isInteger(entry.durationMinutes) ||
        entry.durationMinutes < 1 ||
        entry.durationMinutes > 1440
    ) {
        throw new Error("Продолжительность должна быть от 1 до 1440 минут.");
    }

    validatePercentage(entry.priority, "Приоритет");
    validatePercentage(entry.flexibility, "Гибкость");

    if (
        entry.targetLocationId !== undefined &&
        !entry.targetLocationId.trim()
    ) {
        throw new Error("ID целевой локации не может быть пустым.");
    }
}

/** Проверяет всё недельное расписание, включая уникальность ID записей. */
export function validateWeeklySchedule(
    schedule: WeeklySchedule,
): void {
    const ids = new Set<string>();

    for (const entry of schedule) {
        validateScheduleEntry(entry);

        if (ids.has(entry.id)) {
            throw new Error(
                `Запись расписания с ID "${entry.id}" уже существует.`,
            );
        }

        ids.add(entry.id);
    }
}

function validatePercentage(
    value: number,
    label: string,
): void {
    if (
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
    ) {
        throw new Error(`${label} должен быть в диапазоне от 0 до 100.`);
    }
}
