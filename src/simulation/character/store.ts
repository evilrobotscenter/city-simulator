import {
    createCharacter,
} from "./characterState";

import type {
    CharacterState,
} from "./characterState";

import {
    registerCharacterGoals,
    removeCharacterGoals,
    resetGoalStore,
} from "../ai/goals/goalStore";

import {
    initializeWorld,
    registerCharacterLocation,
    clearCharacterLocations,
    unregisterCharacterLocation,
} from "../world";

/**
 * Единое хранилище персонажей.
 * Игрок и NPC используют одну модель состояния.
 * Положение в мире по-прежнему регистрируется отдельно.
 */
const characters = new Map<string, CharacterState>();

function createPlayerCharacter(): CharacterState {
    initializeWorld();

    const player = createCharacter(
        "player",
        "Главная героиня",
        20,
    );

    registerCharacterGoals(player.id);

    registerCharacterLocation(
        player.id,
        "harbor",
    );

    return player;
}

/** Регистрирует нового персонажа, не изменяя существующие записи. */
export function registerCharacter(
    character: CharacterState,
): void {
    if (characters.has(character.id)) {
        throw new Error(
            `Персонаж с ID "${character.id}" уже зарегистрирован.`,
        );
    }

    registerCharacterGoals(character.id);
    characters.set(character.id, character);
}

/** Возвращает персонажа по ID. */
export function getCharacter(
    characterId: string,
): Readonly<CharacterState> | undefined {
    return characters.get(characterId);
}

/** Возвращает список зарегистрированных персонажей. */
export function getAllCharacters(): ReadonlyArray<Readonly<CharacterState>> {
    return [...characters.values()];
}

/** Обновляет состояние уже зарегистрированного персонажа. */
export function updateCharacter(
    characterId: string,
    character: CharacterState,
): void {
    if (!characters.has(characterId)) {
        throw new Error(
            `Персонаж с ID "${characterId}" не зарегистрирован.`,
        );
    }

    if (character.id !== characterId) {
        throw new Error(
            "ID обновляемого персонажа не совпадает с ID записи.",
        );
    }

    characters.set(characterId, character);
}

/** Удаляет NPC. Игрок удаляется только при полном сбросе симуляции. */
export function removeCharacter(
    characterId: string,
): void {
    if (characterId === "player") {
        throw new Error(
            "Главную героиню нельзя удалить отдельно от сброса симуляции.",
        );
    }

    characters.delete(characterId);
    unregisterCharacterLocation(characterId);
    removeCharacterGoals(characterId);
}

// Игрок остаётся доступен через прежние функции,
// чтобы не переписывать все существующие игровые действия сразу.
characters.set("player", createPlayerCharacter());

export function getPlayerCharacter(): Readonly<CharacterState> {
    const player = getCharacter("player");

    if (!player) {
        throw new Error("Состояние главной героини не зарегистрировано.");
    }

    return player;
}

export function updatePlayerCharacter(
    character: CharacterState,
): void {
    updateCharacter("player", character);
}

/**
 * Полностью сбрасывает реестр персонажей и положение в мире.
 * Используется тестами для возврата к начальному состоянию симуляции.
 */
export function resetPlayerCharacter(): void {
    clearCharacterLocations();
    characters.clear();
    resetGoalStore();
    characters.set("player", createPlayerCharacter());
}
