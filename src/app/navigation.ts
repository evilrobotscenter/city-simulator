import {
    setScreen,
    toggleReducedMotion,
} from "./state";

import {
    eat,
    drinkWater,
    rest,
    takeShower,
    sleep,
} from "../simulation/actions/gameActions";

import type {
    GameAction,
} from "./types";

export function handleNavigation(action: GameAction): void {
    switch (action) {
        case "menu":
        case "new-game":
        case "intro":
        case "continue":
        case "load":
        case "settings":
        case "game":
            setScreen(action);
            break;

        case "motion":
            toggleReducedMotion();
            break;

        case "eat":
            eat();
            break;

        case "drink-water":
            drinkWater();
            break;

        case "rest":
            rest();
            break;

        case "take-shower":
            takeShower();
            break;

        case "sleep":
            sleep();
            break;
    }
}