
import type {
    CalendarDate,
    GameDate,
    Season,
    Weekday,
} from "./types";

const MONTH_LENGTHS = [
    31, 28, 31, 30, 31, 30,
    31, 31, 30, 31, 30, 31,
];

const WEEKDAYS: Weekday[] = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
];

export function isLeapYear(year: number): boolean {
    return year % 400 === 0 ||
        (year % 4 === 0 && year % 100 !== 0);
}

export function getDaysInMonth(
    year: number,
    month: number,
): number {
    validateYear(year);

    if (month < 1 || month > 12) {
        throw new Error("Месяц должен быть от 1 до 12.");
    }

    if (month === 2 && isLeapYear(year)) {
        return 29;
    }

    return MONTH_LENGTHS[month - 1];
}

export function getDaysInYear(year: number): number {
    validateYear(year);
    return isLeapYear(year) ? 366 : 365;
}

export function validateDate(date: GameDate): void {
    validateYear(date.year);

    if (!Number.isInteger(date.month) ||
        date.month < 1 ||
        date.month > 12) {
        throw new Error("Некорректный месяц.");
    }

    const daysInMonth = getDaysInMonth(
        date.year,
        date.month,
    );

    if (!Number.isInteger(date.day) ||
        date.day < 1 ||
        date.day > daysInMonth) {
        throw new Error("Некорректный день месяца.");
    }
}

export function getSeason(month: number): Season {
    if (!Number.isInteger(month) ||
        month < 1 ||
        month > 12) {
        throw new Error("Некорректный месяц.");
    }

    if (month >= 3 && month <= 5) {
        return "spring";
    }

    if (month >= 6 && month <= 8) {
        return "summer";
    }

    if (month >= 9 && month <= 11) {
        return "autumn";
    }

    return "winter";
}

export function getDayOfYear(date: GameDate): number {
    validateDate(date);

    let dayOfYear = date.day;

    for (let month = 1; month < date.month; month++) {
        dayOfYear += getDaysInMonth(date.year, month);
    }

    return dayOfYear;
}

export function getWeekday(date: GameDate): Weekday {
    validateDate(date);

    const timestamp = Date.UTC(
        date.year,
        date.month - 1,
        date.day,
    );

    const weekdayIndex = new Date(timestamp).getUTCDay();

    return WEEKDAYS[(weekdayIndex + 6) % 7];
}

export function getCalendarDate(
    date: GameDate,
): CalendarDate {
    validateDate(date);

    return {
        ...date,
        weekday: getWeekday(date),
        season: getSeason(date.month),
        dayOfYear: getDayOfYear(date),
        isLeapYear: isLeapYear(date.year),
    };
}

function validateYear(year: number): void {
    if (!Number.isInteger(year) || year < 1 || year > 9999) {
        throw new Error("Год должен быть целым числом от 1 до 9999.");
    }
}
