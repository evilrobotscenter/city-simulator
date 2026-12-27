import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";
import {
    createMotivationChangeRecord,
    type MotivationChangeRecord,
} from "./motivationHistory";

/**
 * История изменений мотиваций хранится отдельно для каждого персонажа.
 * Записи одного персонажа упорядочиваются по игровому времени при чтении.
 */
const historyByCharacter = new Map<
    string,
    Map<string, MotivationChangeRecord>
>();

function validateCharacterId(characterId: string): void {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }
}

/**
 * Добавляет запись в историю персонажа.
 *
 * Запись повторно проверяется и копируется перед сохранением.
 * Повторное использование ID записи у одного персонажа запрещено.
 */
export function addCharacterMotivationHistoryRecord(
    record: MotivationChangeRecord,
): void {
    if (!record || typeof record !== "object") {
        throw new Error("Передана некорректная запись истории мотиваций.");
    }

    validateCharacterId(record.characterId);

    if (
        typeof record.motivationId !== "string" ||
        !Object.prototype.hasOwnProperty.call(
            MOTIVATION_CATALOG,
            record.motivationId,
        )
    ) {
        throw new Error(`Неизвестная мотивация в записи истории: "${record.motivationId}".`);
    }

    const validatedRecord = createMotivationChangeRecord(record);
    let characterHistory = historyByCharacter.get(validatedRecord.characterId);

    if (characterHistory?.has(validatedRecord.id)) {
        throw new Error(
            `Запись истории с ID "${validatedRecord.id}" уже существует у персонажа "${validatedRecord.characterId}".`,
        );
    }

    if (!characterHistory) {
        characterHistory = new Map<string, MotivationChangeRecord>();
        historyByCharacter.set(validatedRecord.characterId, characterHistory);
    }

    characterHistory.set(validatedRecord.id, validatedRecord);
}

/**
 * Возвращает полную историю персонажа в хронологическом порядке.
 * При одинаковом игровом времени сохраняется порядок добавления.
 */
export function getCharacterMotivationHistory(
    characterId: string,
): ReadonlyArray<Readonly<MotivationChangeRecord>> {
    validateCharacterId(characterId);

    const records = historyByCharacter.get(characterId);

    if (!records) {
        return [];
    }

    return [...records.values()]
        .sort((a, b) => a.occurredAtMinute - b.occurredAtMinute)
        .map(copyRecord);
}

/** Возвращает историю одной мотивации персонажа в хронологическом порядке. */
export function getCharacterMotivationHistoryByMotivation(
    characterId: string,
    motivationId: MotivationId,
): ReadonlyArray<Readonly<MotivationChangeRecord>> {
    validateCharacterId(characterId);

    if (!Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, motivationId)) {
        throw new Error(`Неизвестная мотивация: "${motivationId}".`);
    }

    return getCharacterMotivationHistory(characterId)
        .filter((record) => record.motivationId === motivationId);
}

/** Возвращает количество сохранённых записей персонажа. */
export function getCharacterMotivationHistoryCount(
    characterId: string,
): number {
    validateCharacterId(characterId);
    return historyByCharacter.get(characterId)?.size ?? 0;
}

/** Удаляет историю одного персонажа. */
export function removeCharacterMotivationHistory(
    characterId: string,
): void {
    validateCharacterId(characterId);
    historyByCharacter.delete(characterId);
}

/** Полностью очищает хранилище. Предназначено для тестов и сброса симуляции. */
export function resetMotivationHistoryStore(): void {
    historyByCharacter.clear();
}

function copyRecord(
    record: MotivationChangeRecord,
): MotivationChangeRecord {
    return {
        ...record,
        previous: { ...record.previous },
        current: { ...record.current },
    };
}
