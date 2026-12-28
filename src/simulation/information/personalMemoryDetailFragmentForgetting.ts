import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Настройки естественного забывания одного смыслового фрагмента.
 * Параметры задаются конфигурацией и подбираются экспериментально.
 */
export interface PersonalMemoryDetailFragmentForgettingSettings {
    /** Базовый период полуснижения сохранности, игровые минуты. */
    baseHalfLifeMinutes: number;
    /** Влияние важности конкретного фрагмента 0..100. */
    fragmentImportanceRetentionFactor: number;
    /** Влияние эмоциональной интенсивности исходного воспоминания 0..100. */
    memoryEmotionalIntensityRetentionFactor: number;
    /** Индивидуальный множитель сохранения фрагментов у NPC; строго больше нуля. */
    individualRetentionMultiplier: number;
}

export interface PersonalMemoryDetailFragmentForgettingResult {
    retention: number;
    elapsedMinutes: number;
    effectiveHalfLifeMinutes: number;
}

/**
 * Рассчитывает плавное экспоненциальное снижение сохранности одного фрагмента.
 * Использует важность фрагмента, эмоциональную интенсивность родительского
 * воспоминания и индивидуальный множитель NPC.
 */
export function calculatePersonalMemoryDetailFragmentForgetting(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
    previous: PersonalMemoryDetailFragmentRetentionRecord,
    currentMinute: number,
    settings: PersonalMemoryDetailFragmentForgettingSettings,
): PersonalMemoryDetailFragmentForgettingResult {
    if (
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0 ||
        !Number.isFinite(memory.emotionalIntensity) ||
        memory.emotionalIntensity < 0 ||
        memory.emotionalIntensity > 100 ||
        !detail ||
        typeof detail !== "object" ||
        typeof detail.id !== "string" ||
        !detail.id.trim() ||
        detail.memoryId !== memory.id ||
        detail.characterId !== memory.characterId ||
        !Number.isInteger(detail.formedAtMinute) ||
        detail.formedAtMinute < memory.formedAtMinute ||
        !fragment ||
        typeof fragment !== "object" ||
        typeof fragment.id !== "string" ||
        !fragment.id.trim() ||
        fragment.detailId !== detail.id ||
        fragment.memoryId !== memory.id ||
        fragment.characterId !== memory.characterId ||
        !Number.isInteger(fragment.formedAtMinute) ||
        fragment.formedAtMinute !== detail.formedAtMinute ||
        !Number.isFinite(fragment.importance) ||
        fragment.importance < 0 ||
        fragment.importance > 100
    ) {
        throw new Error("Фрагмент, деталь или воспоминание содержит некорректные данные для расчёта забывания.");
    }

    if (
        !previous ||
        typeof previous !== "object" ||
        previous.fragmentId !== fragment.id ||
        previous.detailId !== detail.id ||
        previous.memoryId !== memory.id ||
        previous.characterId !== memory.characterId ||
        !Number.isFinite(previous.retention) ||
        previous.retention < 0 ||
        previous.retention > 100 ||
        !Number.isInteger(previous.recordedAtMinute) ||
        previous.recordedAtMinute < fragment.formedAtMinute
    ) {
        throw new Error("Предыдущая запись сохранности не соответствует фрагменту или содержит некорректные данные.");
    }
    if (!Number.isInteger(currentMinute) || currentMinute < previous.recordedAtMinute) {
        throw new Error("Текущее время не может быть раньше предыдущей записи сохранности.");
    }
    if (
        !settings ||
        typeof settings !== "object" ||
        !Number.isFinite(settings.baseHalfLifeMinutes) ||
        settings.baseHalfLifeMinutes <= 0 ||
        !Number.isFinite(settings.fragmentImportanceRetentionFactor) ||
        settings.fragmentImportanceRetentionFactor < 0 ||
        !Number.isFinite(settings.memoryEmotionalIntensityRetentionFactor) ||
        settings.memoryEmotionalIntensityRetentionFactor < 0 ||
        !Number.isFinite(settings.individualRetentionMultiplier) ||
        settings.individualRetentionMultiplier <= 0
    ) {
        throw new Error("Настройки забывания фрагментов содержат некорректные значения.");
    }

    const elapsedMinutes = currentMinute - previous.recordedAtMinute;
    const effectiveHalfLifeMinutes =
        settings.baseHalfLifeMinutes *
        (
            1 +
            settings.fragmentImportanceRetentionFactor * (fragment.importance / 100) +
            settings.memoryEmotionalIntensityRetentionFactor * (memory.emotionalIntensity / 100)
        ) *
        settings.individualRetentionMultiplier;
    const retention =
        previous.retention *
        Math.pow(2, -elapsedMinutes / effectiveHalfLifeMinutes);

    return { retention, elapsedMinutes, effectiveHalfLifeMinutes };
}
