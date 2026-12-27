import {
    createCharacter,
} from "./characterState";

import type {
    CharacterState,
} from "./characterState";

import {
    initializeWorld,
    registerCharacterLocation,
    clearCharacterLocations,
} from "../world";

function createPlayerCharacter(): CharacterState {
    initializeWorld();

    registerCharacterLocation(
        "player",
        "harbor",
    );

    return createCharacter(
        "player",
        "Главная героиня",
        20,
    );
}

let playerCharacter: CharacterState =
    createPlayerCharacter();

export function getPlayerCharacter(): Readonly<CharacterState> {
    return playerCharacter;
}

export function updatePlayerCharacter(
    character: CharacterState,
): void {
    playerCharacter = character;
}

export function resetPlayerCharacter(): void {
    clearCharacterLocations();

    playerCharacter = createPlayerCharacter();
}