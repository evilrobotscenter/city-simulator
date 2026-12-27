import {
    createMotivationConflictContextEventHistoryRecord,
    type MotivationConflictContextEventHistoryRecord,
} from "./motivationConflictContextEventHistory";

/** История событий обстоятельств хранится отдельно для каждого персонажа. */
const historyByCharacter = new Map<
    string,
    Map<string, MotivationConflictContextEventHistoryRecord>
>();

function validateCharacterId(characterId: string): void {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }
}

function copyRecord(
    record: MotivationConflictContextEventHistoryRecord,
): MotivationConflictContextEventHistoryRecord {
    return {
        ...record,
        previousFactor: record.previousFactor
            ? { ...record.previousFactor }
            : null,
        currentFactor: record.currentFactor
            ? { ...record.currentFactor }
            : null,
    };
}

/** Добавляет запись; повторное использование ID у одного персонажа запрещено. */
export function addCharacterMotivationConflictContextEventHistoryRecord(
    input: MotivationConflictContextEventHistoryRecord,
): void {
    const record = createMotivationConflictContextEventHistoryRecord(input);
    let characterHistory = historyByCharacter.get(record.characterId);

    if (characterHistory?.has(record.id)) {
        throw new Error(
            `Запись истории обстоятельств с ID "${record.id}" уже существует у персонажа "${record.characterId}".`,
        );
    }

    if (!characterHistory) {
        characterHistory = new Map<string, MotivationConflictContextEventHistoryRecord>();
        historyByCharacter.set(record.characterId, characterHistory);
    }

    characterHistory.set(record.id, record);
}

/** Возвращает историю персонажа по игровому времени; равные времена стабильны. */
export function getCharacterMotivationConflictContextEventHistory(
    characterId: string,
): ReadonlyArray<Readonly<MotivationConflictContextEventHistoryRecord>> {
    validateCharacterId(characterId);

    const records = historyByCharacter.get(characterId);
    if (!records) {
        return [];
    }

    return [...records.values()]
        .sort((a, b) => a.occurredAtMinute - b.occurredAtMinute)
        .map(copyRecord);
}

/** Возвращает историю только указанного типа события. */
export function getCharacterMotivationConflictContextEventHistoryByType(
    characterId: string,
    eventType: string,
): ReadonlyArray<Readonly<MotivationConflictContextEventHistoryRecord>> {
    validateCharacterId(characterId);

    if (typeof eventType !== "string" || !eventType.trim()) {
        throw new Error("Для фильтрации истории нужно указать тип события.");
    }

    return getCharacterMotivationConflictContextEventHistory(characterId)
        .filter((record) => record.eventType === eventType);
}

/** Возвращает число записей истории персонажа. */
export function getCharacterMotivationConflictContextEventHistoryCount(
    characterId: string,
): number {
    validateCharacterId(characterId);
    return historyByCharacter.get(characterId)?.size ?? 0;
}

/** Удаляет историю одного персонажа. */
export function removeCharacterMotivationConflictContextEventHistory(
    characterId: string,
): void {
    validateCharacterId(characterId);
    historyByCharacter.delete(characterId);
}

/** Полностью очищает хранилище; используется тестами и сбросом симуляции. */
export function resetMotivationConflictContextEventHistoryStore(): void {
    historyByCharacter.clear();
}
