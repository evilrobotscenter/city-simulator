
import type { AppState, GameScreen } from "./types";

const initialState: AppState = {
  currentScreen: "menu",
  reducedMotion: false,
};

let state: AppState = { ...initialState };

export function getState(): Readonly<AppState> {
  return state;
}

export function setScreen(screen: GameScreen): void {
  state = {
    ...state,
    currentScreen: screen,
  };
}

export function toggleReducedMotion(): void {
  state = {
    ...state,
    reducedMotion: !state.reducedMotion,
  };
}

export function resetState(): void {
  state = { ...initialState };
}
