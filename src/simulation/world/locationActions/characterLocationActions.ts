
import {
    getCharacterLocation,
} from "../movement";

import {
    getEnabledLocationActions,
} from "./locationActionState";

/**
 * Возвращает доступные действия для персонажа
 * в его текущей локации.
 */
export function getCharacterLocationActions(
    characterId: string,
) {
    const locationState =
        getCharacterLocation(characterId);

    if (!locationState) {
        return [];
    }

    return getEnabledLocationActions(
        locationState.currentLocationId,
    );
}
