import type {
    TimeControllerState,
    TimeSpeed,
} from "./types";

export function createTimeController(): TimeControllerState {
    return {
        paused: false,
        speed: 1,
        automaticTimeEnabled: false,
    };
}

export function setTimePaused(
    state: TimeControllerState,
    paused: boolean,
): TimeControllerState {
    return {
        ...state,
        paused,
    };
}

export function setTimeSpeed(
    state: TimeControllerState,
    speed: TimeSpeed,
): TimeControllerState {
    return {
        ...state,
        speed,
    };
}

export function setAutomaticTimeEnabled(
    state: TimeControllerState,
    enabled: boolean,
): TimeControllerState {
    return {
        ...state,
        automaticTimeEnabled: enabled,
    };
}

export function getEffectiveTimeSpeed(
    state: TimeControllerState,
): TimeSpeed {
    if (state.paused || !state.automaticTimeEnabled) {
        return 0;
    }

    return state.speed;
}