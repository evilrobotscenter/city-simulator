import type {
    Weekday,
} from "../time/types";

/**
 * Категория планируемого занятия.
 * Это намерение персонажа, а не его физическая активность.
 */
export type ScheduledActivityType =
    | "work"
    | "study"
    | "meal"
    | "sleep"
    | "exercise"
    | "leisure"
    | "social"
    | "personal"
    | "custom";

/**
 * Повторяющаяся запись недельного расписания.
 *
 * Время задаётся минутами от начала суток.
 * Продолжительность может пересекать полночь.
 */
export interface ScheduleEntry {
    id: string;
    type: ScheduledActivityType;
    days: Weekday[];
    startMinuteOfDay: number;
    durationMinutes: number;

    /** Важность занятия: 0 — низкая, 100 — максимальная. */
    priority: number;

    /** Насколько легко можно сдвинуть или пропустить занятие: 0–100. */
    flexibility: number;

    /** Необязательная целевая локация. */
    targetLocationId?: string;

    /** Необязательное пояснение, например название работы или кружка. */
    description?: string;
}

export type WeeklySchedule = ScheduleEntry[];
