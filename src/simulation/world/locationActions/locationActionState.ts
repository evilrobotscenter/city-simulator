
import {
    getLocation,
} from "../locations";

import type {
    LocationActionDefinition,
    LocationActionId,
    LocationActionsState,
} from "./types";

const locationActions: LocationActionsState[] = [];

function cloneActions(
    actions: LocationActionDefinition[],
): LocationActionDefinition[] {
    return actions.map(action => ({ ...action }));
}

/**
 * Регистрирует список действий для существующей локации.
 */
export function registerLocationActions(
    state: LocationActionsState,
): void {
    if (!state.locationId.trim()) {
        throw new Error("Не указан ID локации.");
    }

    if (!getLocation(state.locationId)) {
        throw new Error(
            `Локация "${state.locationId}" не найдена.`,
        );
    }

    if (
        locationActions.some(
            item => item.locationId === state.locationId,
        )
    ) {
        throw new Error(
            `Действия локации "${state.locationId}" уже зарегистрированы.`,
        );
    }

    const actionIds = new Set<LocationActionId>();

    for (const action of state.actions) {
        if (actionIds.has(action.id)) {
            throw new Error(
                `Действие "${action.id}" уже существует в этой локации.`,
            );
        }

        if (!action.name.trim()) {
            throw new Error("У действия должно быть название.");
        }

        if (!Number.isFinite(action.durationMinutes) ||
            action.durationMinutes < 0
        ) {
            throw new Error(
                "Продолжительность действия не может быть отрицательной.",
            );
        }

        actionIds.add(action.id);
    }

    locationActions.push({
        locationId: state.locationId,
        actions: cloneActions(state.actions),
    });
}

/**
 * Возвращает все действия локации.
 */
export function getLocationActions(
    locationId: string,
): LocationActionDefinition[] {
    const state = locationActions.find(
        item => item.locationId === locationId,
    );

    return state ? cloneActions(state.actions) : [];
}

/**
 * Возвращает только включённые действия.
 */
export function getEnabledLocationActions(
    locationId: string,
): LocationActionDefinition[] {
    return getLocationActions(locationId).filter(
        action => action.enabled,
    );
}

/**
 * Включает или выключает действие в конкретной локации.
 */
export function setLocationActionEnabled(
    locationId: string,
    actionId: LocationActionId,
    enabled: boolean,
): void {
    const state = locationActions.find(
        item => item.locationId === locationId,
    );

    if (!state) {
        throw new Error(
            `Действия локации "${locationId}" не зарегистрированы.`,
        );
    }

    const action = state.actions.find(
        item => item.id === actionId,
    );

    if (!action) {
        throw new Error(
            `Действие "${actionId}" не найдено в этой локации.`,
        );
    }

    action.enabled = enabled;
}

/**
 * Удаляет все зарегистрированные действия локаций.
 */
export function clearLocationActions(): void {
    locationActions.length = 0;
}
