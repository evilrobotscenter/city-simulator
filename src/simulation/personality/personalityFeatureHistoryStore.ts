import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";
import {
    createPersonalityFeatureChangeRecord,
    type PersonalityFeatureChangeRecord,
} from "./personalityFeatureHistory";

/** История хранится отдельно для каждого персонажа. */
const historyByCharacter = new Map<string, Map<string, PersonalityFeatureChangeRecord>>();

function validateCharacterId(characterId: string): void {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error("У персонажа должен быть корректный ID.");
    }
}

function copyRecord(record: PersonalityFeatureChangeRecord): PersonalityFeatureChangeRecord {
    return { ...record };
}

/** Добавляет проверенную запись; ID должен быть уникален в истории персонажа. */
export function addCharacterPersonalityFeatureHistoryRecord(
    record: PersonalityFeatureChangeRecord,
): void {
    if (!record || typeof record !== "object") {
        throw new Error("Передана некорректная запись истории психологических особенностей.");
    }
    validateCharacterId(record.characterId);
    if (
        typeof record.featureId !== "string" ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, record.featureId)
    ) {
        throw new Error(`Неизвестная психологическая особенность в истории: "${record.featureId}".`);
    }

    const validated = createPersonalityFeatureChangeRecord(record);
    let characterHistory = historyByCharacter.get(validated.characterId);
    if (characterHistory?.has(validated.id)) {
        throw new Error(`Запись истории с ID "${validated.id}" уже существует у персонажа "${validated.characterId}".`);
    }
    if (!characterHistory) {
        characterHistory = new Map<string, PersonalityFeatureChangeRecord>();
        historyByCharacter.set(validated.characterId, characterHistory);
    }
    characterHistory.set(validated.id, validated);
}

/** Возвращает полную историю персонажа по возрастанию игрового времени. */
export function getCharacterPersonalityFeatureHistory(
    characterId: string,
): ReadonlyArray<Readonly<PersonalityFeatureChangeRecord>> {
    validateCharacterId(characterId);
    const records = historyByCharacter.get(characterId);
    if (!records) return [];
    return [...records.values()]
        .sort((a, b) => a.occurredAtMinute - b.occurredAtMinute)
        .map(copyRecord);
}

/** Возвращает историю одной психологической особенности. */
export function getCharacterPersonalityFeatureHistoryByFeature(
    characterId: string,
    featureId: PersonalityFeatureId,
): ReadonlyArray<Readonly<PersonalityFeatureChangeRecord>> {
    validateCharacterId(characterId);
    if (
        typeof featureId !== "string" ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureId)
    ) {
        throw new Error(`Неизвестная психологическая особенность: "${featureId}".`);
    }
    return getCharacterPersonalityFeatureHistory(characterId)
        .filter((record) => record.featureId === featureId);
}

/** Возвращает число записей истории персонажа. */
export function getCharacterPersonalityFeatureHistoryCount(characterId: string): number {
    validateCharacterId(characterId);
    return historyByCharacter.get(characterId)?.size ?? 0;
}

/** Удаляет историю одного персонажа. */
export function removeCharacterPersonalityFeatureHistory(characterId: string): void {
    validateCharacterId(characterId);
    historyByCharacter.delete(characterId);
}

/** Полностью очищает хранилище; предназначено для тестов и сброса симуляции. */
export function resetPersonalityFeatureHistoryStore(): void {
    historyByCharacter.clear();
}
