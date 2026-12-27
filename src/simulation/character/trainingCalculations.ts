
import type {
    TrainingIntensity,
    TrainingSession,
} from "./trainingTypes";

/**
 * Множители интенсивности тренировки.
 */
const INTENSITY_MULTIPLIERS: Record<
    TrainingIntensity,
    number
> = {
    light: 0.6,
    moderate: 1,
    high: 1.5,
};

/**
 * Рассчитывает общую тренировочную нагрузку.
 *
 * Промежуточный результат не округляется,
 * чтобы избежать накопления погрешности
 * в последующих расчётах энергии и усталости.
 */
export function calculateTrainingLoad(
    session: TrainingSession,
): number {
    if (
        !Number.isSafeInteger(session.durationMinutes) ||
        session.durationMinutes <= 0
    ) {
        throw new Error(
            "Продолжительность тренировки должна быть положительным целым числом минут.",
        );
    }

    const intensityMultiplier =
        INTENSITY_MULTIPLIERS[session.intensity];

    if (intensityMultiplier === undefined) {
        throw new Error(
            "Неизвестная интенсивность тренировки.",
        );
    }

    return (
        (session.durationMinutes / 60) *
        intensityMultiplier
    );
}
