import {
    advanceTime,
    createGameClock,
    getCalendarDate,
    getDaysInMonth,
    getFormattedTime,
    getSeason,
    getWeekday,
    isLeapYear,
} from "./index";

function runTimeTests(): void {
    console.log("=== ТЕСТЫ КАЛЕНДАРЯ И ЧАСОВ ===");

    // Високосные годы
    console.assert(isLeapYear(2024), "2024 должен быть високосным.");
    console.assert(isLeapYear(2000), "2000 должен быть високосным.");
    console.assert(!isLeapYear(1900), "1900 не должен быть високосным.");
    console.assert(!isLeapYear(2026), "2026 не должен быть високосным.");

    // Дни в феврале
    console.assert(getDaysInMonth(2024, 2) === 29);
    console.assert(getDaysInMonth(2026, 2) === 28);

    // Сезоны
    console.assert(getSeason(3) === "spring");
    console.assert(getSeason(7) === "summer");
    console.assert(getSeason(10) === "autumn");
    console.assert(getSeason(12) === "winter");

    // Дни недели
    console.assert(getWeekday({ year: 2026, month: 1, day: 1 }) === "thursday");
    console.assert(getWeekday({ year: 2026, month: 12, day: 26 }) === "saturday");

    // Переход через полночь
    let clock = createGameClock(
        { year: 2026, month: 12, day: 31 },
        { hour: 23, minute: 30 },
    );

    clock = advanceTime(clock, 60);

    console.assert(clock.date.year === 2027);
    console.assert(clock.date.month === 1);
    console.assert(clock.date.day === 1);
    console.assert(clock.time.hour === 0);
    console.assert(clock.time.minute === 30);

    // Переход через високосный февраль
    clock = createGameClock(
        { year: 2024, month: 2, day: 28 },
        { hour: 12, minute: 0 },
    );

    clock = advanceTime(clock, 1440);

    console.assert(clock.date.month === 2);
    console.assert(clock.date.day === 29);

    // Форматирование времени
    console.assert(
        getFormattedTime({ hour: 8, minute: 5 }) === "08:05",
    );

    // Общее количество прошедших минут
    console.assert(clock.totalMinutes === 1440);

    // Проверка данных календаря
    const calendarDate = getCalendarDate({
        year: 2026,
        month: 12,
        day: 26,
    });

    console.assert(calendarDate.season === "winter");
    console.assert(calendarDate.weekday === "saturday");
    console.assert(calendarDate.isLeapYear === false);

    console.log("=== ТЕСТЫ ЗАВЕРШЕНЫ ===");
}

runTimeTests();