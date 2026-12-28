import type { PersonalMemoryRecord } from "./personalMemoryRecord";
import type { PersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";

/**
 * Настройки естественного забывания.
 *
 * Все коэффициенты задаются конфигурацией игры или вызывающей системой:
 * модуль не навязывает универсальные сроки и не хранит глобальные настройки.
 */
export interface PersonalMemoryForgettingSettings {
    /** Базовый период полуснижения доступности в игровых минутах. */
    baseHalfLifeMinutes: number;
    /** Насколько важность 0..100 увеличивает базовый период полуснижения. */
    importanceRetentionFactor: number;
    /** Насколько эмоциональная интенсивность 0..100 увеличивает период. */
    emotionalIntensityRetentionFactor: number;
    /** Индивидуальный множитель сохранения памяти NPC; должен быть больше нуля. */
    individualRetentionMultiplier: number;
}

/** Результат расчёта без изменения исходных записей и без сохранения истории. */
export interface PersonalMemoryForgettingResult {
    accessibility: number;
    elapsedMinutes: number;
    effectiveHalfLifeMinutes: number;
}

/**
 * Рассчитывает естественное снижение доступности воспоминания.
 *
 * Эффективный период полуснижения:
 * baseHalfLife * (1 + importanceFactor * importance/100
 *                   + emotionalFactor * emotionalIntensity/100)
 *                 * individualRetentionMultiplier
 *
 * Затем применяется экспоненциальное затухание:
 * A(t) = A0 * 2^(-elapsedMinutes / effectiveHalfLife).
 *
 * Функция чистая: не изменяет воспоминание или запись доступности,
 * не создаёт новую запись и не восстанавливает забытые подробности.
 * Сохранение значимого изменения остаётся ответственностью вызывающей системы.
 */
export function calculatePersonalMemoryForgetting(
    memory: PersonalMemoryRecord,
    previous: PersonalMemoryAccessibilityRecord,
    currentMinute: number,
    settings: PersonalMemoryForgettingSettings,
): PersonalMemoryForgettingResult {
    if (
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0 ||
        !Number.isFinite(memory.importance) ||
        memory.importance < 0 ||
        memory.importance > 100 ||
        !Number.isFinite(memory.emotionalIntensity) ||
        memory.emotionalIntensity < 0 ||
        memory.emotionalIntensity > 100
    ) {
        throw new Error("Запись личного воспоминания содержит некорректные данные для расчёта забывания.");
    }

    if (
        !previous ||
        typeof previous !== "object" ||
        previous.memoryId !== memory.id ||
        previous.characterId !== memory.characterId ||
        !Number.isFinite(previous.accessibility) ||
        previous.accessibility < 0 ||
        previous.accessibility > 100 ||
        !Number.isInteger(previous.recordedAtMinute) ||
        previous.recordedAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Предыдущая запись доступности не соответствует воспоминанию или содержит некорректные данные.");
    }

    if (!Number.isInteger(currentMinute) || currentMinute < previous.recordedAtMinute) {
        throw new Error("Текущее время не может быть раньше предыдущей записи доступности.");
    }

    if (
        !settings ||
        typeof settings !== "object" ||
        !Number.isFinite(settings.baseHalfLifeMinutes) ||
        settings.baseHalfLifeMinutes <= 0 ||
        !Number.isFinite(settings.importanceRetentionFactor) ||
        settings.importanceRetentionFactor < 0 ||
        !Number.isFinite(settings.emotionalIntensityRetentionFactor) ||
        settings.emotionalIntensityRetentionFactor < 0 ||
        !Number.isFinite(settings.individualRetentionMultiplier) ||
        settings.individualRetentionMultiplier <= 0
    ) {
        throw new Error("Настройки забывания содержат некорректные значения.");
    }

    const elapsedMinutes = currentMinute - previous.recordedAtMinute;
    const effectiveHalfLifeMinutes =
        settings.baseHalfLifeMinutes *
        (
            1 +
            settings.importanceRetentionFactor * (memory.importance / 100) +
            settings.emotionalIntensityRetentionFactor * (memory.emotionalIntensity / 100)
        ) *
        settings.individualRetentionMultiplier;

    const accessibility =
        previous.accessibility *
        Math.pow(2, -elapsedMinutes / effectiveHalfLifeMinutes);

    return {
        accessibility,
        elapsedMinutes,
        effectiveHalfLifeMinutes,
    };
}
