
export type Season =
    | "spring"
    | "summer"
    | "autumn"
    | "winter";

export type Weekday =
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday"
    | "sunday";

export type TimeSpeed = 0 | 1 | 2 | 4;

export interface GameDate {
    year: number;
    month: number;
    day: number;
}

export interface GameTime {
    hour: number;
    minute: number;
}

export interface CalendarDate extends GameDate {
    weekday: Weekday;
    season: Season;
    dayOfYear: number;
    isLeapYear: boolean;
}

export interface GameClockState {
    date: GameDate;
    time: GameTime;

    totalMinutes: number;
    startDate: GameDate;
    startTime: GameTime;
}

export interface TimeControllerState {
    paused: boolean;
    speed: TimeSpeed;
    automaticTimeEnabled: boolean;
}

export interface ScheduledTimeEvent {
    id: string;
    scheduledMinute: number;
    type: string;
    payload?: unknown;
    processed: boolean;
}
