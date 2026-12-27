import {
    createMotivationConflictContextFactor,
    type MotivationConflictContextFactor,
    type MotivationConflictContextFactorInput,
} from "./motivationConflictContext";

/**
 * Действующие обстоятельства хранятся отдельно для каждого персонажа.
 * Это оперативное хранилище: сохранение в игровые сейвы будет подключено позже.
 */
const factorsByCharacter = new Map<
    string,
    Map<string, MotivationConflictContextFactor>
>();

function validateCharacterId(characterId: string): void {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }
}

/** Добавляет новое действующее обстоятельство персонажа. */
export function addCharacterMotivationConflictContextFactor(
    characterId: string,
    input: MotivationConflictContextFactorInput,
): void {
    validateCharacterId(characterId);
    const factor = createMotivationConflictContextFactor(input);

    let characterFactors = factorsByCharacter.get(characterId);

    if (characterFactors?.has(factor.id)) {
        throw new Error(
            `Контекстный фактор с ID "${factor.id}" уже существует у персонажа "${characterId}".`,
        );
    }

    if (!characterFactors) {
        characterFactors = new Map<string, MotivationConflictContextFactor>();
        factorsByCharacter.set(characterId, characterFactors);
    }

    characterFactors.set(factor.id, factor);
}

/**
 * Заменяет существующий фактор.
 * ID в переданных данных должен совпадать с ID обновляемой записи.
 */
export function updateCharacterMotivationConflictContextFactor(
    characterId: string,
    factorId: string,
    input: MotivationConflictContextFactorInput,
): void {
    validateCharacterId(characterId);

    if (typeof factorId !== "string" || !factorId.trim()) {
        throw new Error("У обновляемого контекстного фактора должен быть корректный ID.");
    }

    const characterFactors = factorsByCharacter.get(characterId);

    if (!characterFactors?.has(factorId)) {
        throw new Error(
            `Контекстный фактор "${factorId}" не найден у персонажа "${characterId}".`,
        );
    }

    const factor = createMotivationConflictContextFactor(input);

    if (factor.id !== factorId) {
        throw new Error("ID фактора при обновлении нельзя менять.");
    }

    characterFactors.set(factorId, factor);
}

/** Удаляет обстоятельство; возвращает false, если такого фактора нет. */
export function removeCharacterMotivationConflictContextFactor(
    characterId: string,
    factorId: string,
): boolean {
    validateCharacterId(characterId);

    if (typeof factorId !== "string" || !factorId.trim()) {
        throw new Error("У удаляемого контекстного фактора должен быть корректный ID.");
    }

    const characterFactors = factorsByCharacter.get(characterId);

    if (!characterFactors) {
        return false;
    }

    const removed = characterFactors.delete(factorId);

    if (characterFactors.size === 0) {
        factorsByCharacter.delete(characterId);
    }

    return removed;
}

/** Возвращает копии всех действующих обстоятельств персонажа. */
export function getCharacterMotivationConflictContextFactors(
    characterId: string,
): MotivationConflictContextFactor[] {
    validateCharacterId(characterId);

    const characterFactors = factorsByCharacter.get(characterId);

    if (!characterFactors) {
        return [];
    }

    return [...characterFactors.values()].map((factor) => ({ ...factor }));
}

/** Возвращает количество действующих обстоятельств персонажа. */
export function getCharacterMotivationConflictContextFactorCount(
    characterId: string,
): number {
    validateCharacterId(characterId);
    return factorsByCharacter.get(characterId)?.size ?? 0;
}

/** Удаляет все действующие обстоятельства одного персонажа. */
export function removeCharacterMotivationConflictContextFactors(
    characterId: string,
): void {
    validateCharacterId(characterId);
    factorsByCharacter.delete(characterId);
}

/** Полностью очищает хранилище. Предназначено для тестов и сброса симуляции. */
export function resetMotivationConflictContextStore(): void {
    factorsByCharacter.clear();
}
