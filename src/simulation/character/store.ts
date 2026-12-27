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
    removeCharacterMotivationConflictContextFactors,
    resetMotivationConflictContextStore,
} from "../motivation/motivationConflictContextStore";

import {
    resetMotivationConflictContextEventHistoryStore,
} from "../motivation/motivationConflictContextEventHistoryStore";

import {
    resetMotivationHistoryStore,
} from "../motivation/motivationHistoryStore";

import {
    resetPersonalityFeatureHistoryStore,
} from "../personality/personalityFeatureHistoryStore";

import {
    resetPersonalityFeatureEventProcessing,
} from "../personality/personalityFeatureEventProcessing";

import {
    removeSchedule,
    clearSchedules,
} from "../schedule/scheduleStore";

import {
    resetLifeEventStore,
} from "../events/lifeEventStore";

import {
    resetLifeStoryStore,
} from "../events/lifeStoryStore";

import {
    initializeWorld,
    registerCharacterLocation,
    clearCharacterLocations,
    resetWorld,
    unregisterCharacterLocation,
} from "../world";

import {
    resetGameTime,
} from "../time/store";

/**
 * Единое хранилище персонажей.
 * Игрок и NPC используют одну модель состояния.
 * Положение в мире по-прежнему регистрируется отдельно.
 *
 * В хранилище и из него передаются независимые снимки состояния:
 * вызывающий код не должен иметь возможности менять внутренние данные
 * персонажа через сохранённую ссылку на объект или вложенный массив.
 */
const characters = new Map<string, CharacterState>();

/**
 * ID удалённого персонажа нельзя повторно использовать до полного сброса
 * симуляции: исторические записи продолжают ссылаться на прежнего владельца.
 */
const retiredCharacterIds = new Set<string>();

/**
 * CharacterState состоит из сериализуемых значений, массивов и обычных
 * объектов. Рекурсивное копирование сохраняет эту модель без зависимости
 * от structuredClone, отсутствующего в целевой библиотеке ES2020.
 */
function cloneValue<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map((item) => cloneValue(item)) as T;
    }

    if (value !== null && typeof value === "object") {
        const clone: Record<string, unknown> = {};

        for (const [key, nestedValue] of Object.entries(
            value as Record<string, unknown>,
        )) {
            clone[key] = cloneValue(nestedValue);
        }

        return clone as T;
    }

    return value;
}

function cloneCharacterState(
    character: CharacterState,
): CharacterState {
    return cloneValue(character);
}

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

/** Регистрирует независимую копию персонажа, не изменяя существующие записи. */
export function registerCharacter(
    character: CharacterState,
): void {
    if (!character || typeof character !== "object") {
        throw new Error("Для регистрации передано некорректное состояние персонажа.");
    }

    if (typeof character.id !== "string" || !character.id.trim()) {
        throw new Error("У регистрируемого персонажа должен быть непустой ID.");
    }

    if (characters.has(character.id)) {
        throw new Error(
            `Персонаж с ID "${character.id}" уже зарегистрирован.`,
        );
    }

    if (retiredCharacterIds.has(character.id)) {
        throw new Error(
            `ID "${character.id}" принадлежит удалённому персонажу и зарезервирован до полного сброса симуляции.`,
        );
    }

    const characterSnapshot = cloneCharacterState(character);

    registerCharacterGoals(characterSnapshot.id);
    characters.set(characterSnapshot.id, characterSnapshot);
}

/** Возвращает независимый снимок персонажа по ID. */
export function getCharacter(
    characterId: string,
): Readonly<CharacterState> | undefined {
    const character = characters.get(characterId);

    return character
        ? cloneCharacterState(character)
        : undefined;
}

/** Возвращает независимые снимки всех зарегистрированных персонажей. */
export function getAllCharacters(): ReadonlyArray<Readonly<CharacterState>> {
    return [...characters.values()].map(cloneCharacterState);
}

/** Обновляет состояние зарегистрированного персонажа независимой копией. */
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

    characters.set(
        characterId,
        cloneCharacterState(character),
    );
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

    if (characters.has(characterId)) {
        retiredCharacterIds.add(characterId);
    }

    characters.delete(characterId);
    unregisterCharacterLocation(characterId);
    removeCharacterGoals(characterId);
    removeSchedule(characterId);
    removeCharacterMotivationConflictContextFactors(characterId);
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
 * Полностью сбрасывает симуляцию к начальному состоянию.
 *
 * В отличие от удаления отдельного NPC, полный сброс очищает историю,
 * резерв ID, динамическое состояние мира и игровое время. После этого
 * начальный мир и новая героиня создаются заново.
 */
export function resetPlayerCharacter(): void {
    characters.clear();
    retiredCharacterIds.clear();

    // Оперативные данные персонажей.
    resetGoalStore();
    clearSchedules();
    resetMotivationConflictContextStore();

    // История очищается только при полном сбросе симуляции,
    // но не при удалении отдельного NPC.
    resetMotivationHistoryStore();
    resetMotivationConflictContextEventHistoryStore();
    resetPersonalityFeatureHistoryStore();
    resetPersonalityFeatureEventProcessing();
    resetLifeEventStore();
    resetLifeStoryStore();

    // Сначала очищаем положения персонажей: они хранятся отдельно от мира.
    clearCharacterLocations();

    // Сброс динамического мира и времени до начальных значений.
    resetWorld();
    resetGameTime();

    characters.set("player", createPlayerCharacter());
}
