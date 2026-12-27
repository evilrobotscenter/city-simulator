
import type {
    GameClockState,
    GameDate,
    GameTime,
} from "./types";

import {
    getDaysInMonth,
    validateDate,
} from "./calendar";

const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export function createGameClock(
    startDate: GameDate,
    startTime: GameTime = { hour: 8, minute: 0 },
): GameClockState {
    validateDate(startDate);
    validateTime(startTime);

    return {
        date: { ...startDate },
        time: { ...startTime },
        totalMinutes: 0,
        startDate: { ...startDate },
        startTime: { ...startTime },
    };
}

export function advanceTime(
    clock: GameClockState,
    minutes: number,
): GameClockState {
    if (!Number.isSafeInteger(minutes) || minutes < 0) {
        throw new Error(
            "Продолжительность должна быть целым неотрицательным числом минут.",
        );
    }

    const absoluteMinutes =
        clock.time.hour * MINUTES_PER_HOUR +
        clock.time.minute +
        minutes;

    const daysToAdvance = Math.floor(
        absoluteMinutes / MINUTES_PER_DAY,
    );

    const remainingMinutes =
        absoluteMinutes % MINUTES_PER_DAY;

    const newTime: GameTime = {
        hour: Math.floor(
            remainingMinutes / MINUTES_PER_HOUR,
        ),
        minute: remainingMinutes % MINUTES_PER_HOUR,
    };

    let newDate = { ...clock.date };

    for (let i = 0; i < daysToAdvance; i++) {
        newDate = advanceOneDay(newDate);
    }

    return {
        ...clock,
        date: newDate,
        time: newTime,
        totalMinutes: clock.totalMinutes + minutes,
    };
}

export function getTotalElapsedMinutes(
    clock: GameClockState,
): number {
    return clock.totalMinutes;
}

export function getFormattedTime(
    time: GameTime,
): string {
    validateTime(time);

    const hours = String(time.hour).padStart(2, "0");
    const minutes = String(time.minute).padStart(2, "0");

    return `${hours}:${minutes}`;
}

function advanceOneDay(date: GameDate): GameDate {
    const daysInMonth = getDaysInMonth(
        date.year,
        date.month,
    );

    if (date.day < daysInMonth) {
        return {
            ...date,
            day: date.day + 1,
        };
    }

    if (date.month < 12) {
        return {
            year: date.year,
            month: date.month + 1,
            day: 1,
        };
    }

    if (date.year >= 9999) {
        throw new Error(
            "Достигнут максимальный поддерживаемый год.",
        );
    }

    return {
        year: date.year + 1,
        month: 1,
        day: 1,
    };
}

function validateTime(time: GameTime): void {
    if (
        !Number.isInteger(time.hour) ||
        time.hour < 0 ||
        time.hour > 23
    ) {
        throw new Error("Час должен быть от 0 до 23.");
    }

    if (
        !Number.isInteger(time.minute) ||
        time.minute < 0 ||
        time.minute > 59
    ) {
        throw new Error("Минуты должны быть от 0 до 59.");
    }
}
