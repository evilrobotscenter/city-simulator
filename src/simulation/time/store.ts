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

/** Возвращает игровое время как независимую копию состояния. */
export function getGameTimeState(): Readonly<GameTimeState> {
    return {
        clock: {
            ...gameTimeState.clock,
            date: { ...gameTimeState.clock.date },
            time: { ...gameTimeState.clock.time },
            startTime: { ...gameTimeState.clock.startTime },
        },
        gameDay: gameTimeState.gameDay,
    };
}

/** Сбрасывает игровое время к стандартной начальной дате и времени. */
export function resetGameTime(): void {
    gameTimeState = createGameTimeState(
        DEFAULT_START_DATE,
        DEFAULT_START_TIME,
    );
}

export function advanceGameTimeBy(minutes: number): void {
    gameTimeState = advanceGameTime(gameTimeState, minutes);
}
