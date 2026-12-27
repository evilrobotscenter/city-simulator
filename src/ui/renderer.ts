
import { getState } from "../app/state";
import { getScreenTemplate } from "./screens/templates";

export function renderScreen(root: HTMLDivElement): void {
  const state = getState();

  document.body.classList.toggle(
    "reduced-motion",
    state.reducedMotion
  );

  root.innerHTML = getScreenTemplate(state.currentScreen);
}
