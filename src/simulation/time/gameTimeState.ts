import {
    advanceTime,
    createGameClock,
} from "./clock";

import {
    getCalendarDate,
} from "./calendar";

import type {
    GameClockState,
    GameDate,
    GameTime,
} from "./types";

export interface GameTimeState {
    clock: GameClockState;
    gameDay: number;
}

export function createGameTimeState(
    startDate: GameDate,
    startTime: GameTime = { hour: 8, minute: 0 },
): GameTimeState {
    return {
        clock: createGameClock(startDate, startTime),
        gameDay: 1,
    };
}

export function advanceGameTime(
    state: GameTimeState,
    minutes: number,
): GameTimeState {
    const clock = advanceTime(state.clock, minutes);

    const startMinutes =
        state.clock.startTime.hour * 60 +
        state.clock.startTime.minute;

    const gameDay = Math.floor(
        (startMinutes + clock.totalMinutes) / 1440,
    ) + 1;

    return {
        clock,
        gameDay,
    };
}

export function getCurrentCalendarDate(
    state: GameTimeState,
) {
    return getCalendarDate(state.clock.date);
}

export function getCurrentGameTime(
    state: GameTimeState,
): GameTime {
    return { ...state.clock.time };
}