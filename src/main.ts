import { initializeInteractions } from "./ui/interactions";
import { renderScreen } from "./ui/renderer";

const appRoot = document.querySelector<HTMLDivElement>("#app");

if (!appRoot) {
  throw new Error("Не найден корневой элемент #app в index.html");
}

initializeInteractions(appRoot);
renderScreen(appRoot);