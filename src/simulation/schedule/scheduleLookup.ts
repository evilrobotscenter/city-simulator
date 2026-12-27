import {
    getWeekday,
    validateDate,
} from "../time/calendar";

import type {
    GameDate,
    GameTime,
    Weekday,
} from "../time/types";

import type {
    ScheduleEntry,
    WeeklySchedule,
} from "./types";

import {
    validateWeeklySchedule,
} from "./scheduleValidation";

export interface ActiveScheduleEntry {
    entry: ScheduleEntry;

    /** День недели, на который было запланировано начало занятия. */
    scheduledWeekday: Weekday;

    /** true, если занятие началось накануне и продолжается после полуночи. */
    isOvernightContinuation: boolean;

    /** Сколько минут занятие уже продолжается. */
    elapsedMinutes: number;

    /** Сколько минут осталось до планового завершения. */
    remainingMinutes: number;
}

/**
 * Находит занятие, активное в указанную игровую дату и время.
 * При пересечении записей побеждает более высокий приоритет.
 * При равном приоритете — занятие, начавшееся позднее.
 */
export function findActiveScheduleEntry(
    schedule: WeeklySchedule,
    date: GameDate,
    time: GameTime,
): ActiveScheduleEntry | undefined {
    validateWeeklySchedule(schedule);
    validateDate(date);
    validateTime(time);

    const weekday = getWeekday(date);
    const previousWeekday = getPreviousWeekday(weekday);
    const minuteOfDay = time.hour * 60 + time.minute;

    const matches: ActiveScheduleEntry[] = [];

    for (const entry of schedule) {
        if (entry.days.includes(weekday)) {
            const elapsedMinutes =
                minuteOfDay - entry.startMinuteOfDay;

            if (
                elapsedMinutes >= 0 &&
                elapsedMinutes < entry.durationMinutes
            ) {
                matches.push({
                    entry,
                    scheduledWeekday: weekday,
                    isOvernightContinuation: false,
                    elapsedMinutes,
                    remainingMinutes:
                        entry.durationMinutes - elapsedMinutes,
                });
            }
        }

        if (
            minuteOfDay < entry.startMinuteOfDay &&
            entry.days.includes(previousWeekday)
        ) {
            const elapsedMinutes =
                1440 - entry.startMinuteOfDay + minuteOfDay;

            if (elapsedMinutes < entry.durationMinutes) {
                matches.push({
                    entry,
                    scheduledWeekday: previousWeekday,
                    isOvernightContinuation: true,
                    elapsedMinutes,
                    remainingMinutes:
                        entry.durationMinutes - elapsedMinutes,
                });
            }
        }
    }

    matches.sort((a, b) => {
        if (a.entry.priority !== b.entry.priority) {
            return b.entry.priority - a.entry.priority;
        }

        // При одинаковом приоритете меньшее elapsed означает более позднее начало.
        return a.elapsedMinutes - b.elapsedMinutes;
    });

    return matches[0];
}

function getPreviousWeekday(
    weekday: Weekday,
): Weekday {
    const weekdays: Weekday[] = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
    ];

    const index = weekdays.indexOf(weekday);
    return weekdays[(index + 6) % 7];
}

function validateTime(time: GameTime): void {
    if (
        !Number.isInteger(time.hour) ||
        time.hour < 0 ||
        time.hour > 23 ||
        !Number.isInteger(time.minute) ||
        time.minute < 0 ||
        time.minute > 59
    ) {
        throw new Error("Некорректное игровое время.");
    }
}
