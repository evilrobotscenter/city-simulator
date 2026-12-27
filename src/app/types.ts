export type GameScreen =
    | "menu"
    | "new-game"
    | "intro"
    | "continue"
    | "load"
    | "settings"
    | "game";

export type GameAction =
    | GameScreen
    | "motion"
    | "eat"
    | "drink-water"
    | "rest"
    | "take-shower"
    | "sleep";

export interface AppState {
    currentScreen: GameScreen;
    reducedMotion: boolean;
}