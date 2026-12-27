import {
    PERSONALITY_FEATURE_CATALOG,
    type PersonalityFeatureId,
} from "./personalityFeatureCatalog";

/** Запись об изменении одной психологической особенности персонажа. */
export interface PersonalityFeatureChangeRecord {
    /** Уникальный ID записи, который передаёт вызывающая система. */
    id: string;
    characterId: string;
    featureId: PersonalityFeatureId;
    previous: number;
    current: number;
    reason: string;
    occurredAtMinute: number;
}

export type CreatePersonalityFeatureChangeRecordInput =
    PersonalityFeatureChangeRecord;

/** Создаёт и проверяет запись истории изменения психологической особенности. */
export function createPersonalityFeatureChangeRecord(
    input: CreatePersonalityFeatureChangeRecordInput,
): PersonalityFeatureChangeRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные записи истории психологических особенностей.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("Для записи истории нужен идентификатор.");
    }
    if (typeof input.characterId !== "string" || !input.characterId.trim()) {
        throw new Error("Для записи истории нужен ID персонажа.");
    }
    if (
        typeof input.featureId !== "string" ||
        !Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, input.featureId)
    ) {
        throw new Error(`Неизвестная психологическая особенность: "${input.featureId}".`);
    }
    for (const [label, value] of [["previous", input.previous], ["current", input.current]] as const) {
        if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
            throw new Error(`Значение "${label}" должно быть числом от 0 до 100.`);
        }
    }
    if (input.previous === input.current) {
        throw new Error("Нельзя записать историю, если значение особенности не изменилось.");
    }
    if (typeof input.reason !== "string" || !input.reason.trim()) {
        throw new Error("Для записи истории нужно указать причину изменения.");
    }
    if (!Number.isInteger(input.occurredAtMinute) || input.occurredAtMinute < 0) {
        throw new Error("Игровое время изменения должно быть целым числом не меньше нуля.");
    }
    return {
        ...input,
        id: input.id.trim(),
        characterId: input.characterId.trim(),
        reason: input.reason.trim(),
    };
}
