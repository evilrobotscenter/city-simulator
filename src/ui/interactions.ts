import {
    handleNavigation,
} from "../app/navigation";

import {
    subscribeNotifications,
} from "../app/notifications";

import {
    renderScreen,
} from "./renderer";

import type {
    GameAction,
} from "../app/types";

export function initializeInteractions(root: HTMLDivElement): void {
    root.addEventListener("click", (event: MouseEvent) => {
        const target = event.target;

        if (!(target instanceof Element)) {
            return;
        }

        const button = target.closest<HTMLButtonElement>("[data-action]");

        if (!button) {
            return;
        }

        const action = button.dataset.action as GameAction | undefined;

        if (!action) {
            return;
        }

        handleNavigation(action);
        renderScreen(root);
    });

    subscribeNotifications(() => {
        renderScreen(root);
    });
}