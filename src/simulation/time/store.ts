import {
    createGameTimeState,
    type GameTimeState,
    type GameDate,
    type GameTime,
    advanceGameTime,
} from "./index";

const DEFAULT_START_DATE: GameDate = {
    year: 2026,
    month: 1,
    day: 1,
};

const DEFAULT_START_TIME: GameTime = {
    hour: 8,
    minute: 0,
};

let gameTimeState: GameTimeState = createGameTimeState(
    DEFAULT_START_DATE,
    DEFAULT_START_TIME,
);

export function initializeGameTime(
    startDate: GameDate,
    startTime: GameTime = DEFAULT_START_TIME,
): void {
    gameTimeState = createGameTimeState(startDate, startTime);
}

export function getGameTimeState(): Readonly<GameTimeState> {
    return gameTimeState;
}

export function advanceGameTimeBy(minutes: number): void {
    gameTimeState = advanceGameTime(gameTimeState, minutes);
}