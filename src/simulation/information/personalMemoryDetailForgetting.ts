import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Настройки естественного забывания отдельной детали.
 * Числовые параметры задаются конфигурацией и подбираются экспериментально.
 */
export interface PersonalMemoryDetailForgettingSettings {
    /** Базовый период полуснижения сохранности детали, игровые минуты. */
    baseHalfLifeMinutes: number;
    /** Влияние важности детали 0..100 на скорость её сохранения. */
    detailImportanceRetentionFactor: number;
    /** Влияние эмоциональной интенсивности исходного воспоминания 0..100. */
    memoryEmotionalIntensityRetentionFactor: number;
    /** Индивидуальный множитель сохранения деталей у NPC; строго больше нуля. */
    individualRetentionMultiplier: number;
}

export interface PersonalMemoryDetailForgettingResult {
    retention: number;
    elapsedMinutes: number;
    effectiveHalfLifeMinutes: number;
}

/**
 * Рассчитывает плавное экспоненциальное снижение сохранности детали.
 *
 * Эффективный период полуснижения зависит от важности конкретной детали,
 * эмоциональной интенсивности исходного воспоминания и индивидуального
 * множителя NPC. Расчёт не меняет ни деталь, ни исходное воспоминание,
 * ни историю сохранности.
 */
export function calculatePersonalMemoryDetailForgetting(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    previous: PersonalMemoryDetailRetentionRecord,
    currentMinute: number,
    settings: PersonalMemoryDetailForgettingSettings,
): PersonalMemoryDetailForgettingResult {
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
        !Number.isFinite(detail.importance) ||
        detail.importance < 0 ||
        detail.importance > 100
    ) {
        throw new Error("Деталь или исходное воспоминание содержит некорректные данные для расчёта забывания.");
    }

    if (
        !previous ||
        typeof previous !== "object" ||
        previous.detailId !== detail.id ||
        previous.memoryId !== memory.id ||
        previous.characterId !== memory.characterId ||
        !Number.isFinite(previous.retention) ||
        previous.retention < 0 ||
        previous.retention > 100 ||
        !Number.isInteger(previous.recordedAtMinute) ||
        previous.recordedAtMinute < detail.formedAtMinute
    ) {
        throw new Error("Предыдущая запись сохранности не соответствует детали или содержит некорректные данные.");
    }
    if (!Number.isInteger(currentMinute) || currentMinute < previous.recordedAtMinute) {
        throw new Error("Текущее время не может быть раньше предыдущей записи сохранности.");
    }
    if (
        !settings ||
        typeof settings !== "object" ||
        !Number.isFinite(settings.baseHalfLifeMinutes) ||
        settings.baseHalfLifeMinutes <= 0 ||
        !Number.isFinite(settings.detailImportanceRetentionFactor) ||
        settings.detailImportanceRetentionFactor < 0 ||
        !Number.isFinite(settings.memoryEmotionalIntensityRetentionFactor) ||
        settings.memoryEmotionalIntensityRetentionFactor < 0 ||
        !Number.isFinite(settings.individualRetentionMultiplier) ||
        settings.individualRetentionMultiplier <= 0
    ) {
        throw new Error("Настройки забывания деталей содержат некорректные значения.");
    }

    const elapsedMinutes = currentMinute - previous.recordedAtMinute;
    const effectiveHalfLifeMinutes =
        settings.baseHalfLifeMinutes *
        (
            1 +
            settings.detailImportanceRetentionFactor * (detail.importance / 100) +
            settings.memoryEmotionalIntensityRetentionFactor * (memory.emotionalIntensity / 100)
        ) *
        settings.individualRetentionMultiplier;
    const retention =
        previous.retention *
        Math.pow(2, -elapsedMinutes / effectiveHalfLifeMinutes);

    return { retention, elapsedMinutes, effectiveHalfLifeMinutes };
}
