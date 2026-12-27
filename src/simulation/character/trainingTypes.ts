
/**
 * Направления физической подготовки.
 */
export type TrainingDiscipline =
    | "cardio"
    | "strength"
    | "bodyweight"
    | "martial_arts";

/**
 * Интенсивность тренировки.
 */
export type TrainingIntensity =
    | "light"
    | "moderate"
    | "high";

/**
 * Описание одной тренировочной сессии.
 */
export interface TrainingSession {
    discipline: TrainingDiscipline;

    intensity: TrainingIntensity;

    durationMinutes: number;
}

/**
 * Результат обработки тренировочной сессии.
 */
export interface TrainingResult {
    discipline: TrainingDiscipline;

    durationMinutes: number;

    intensity: TrainingIntensity;

    fatigueGenerated: number;

    strengthGain: number;

    enduranceGain: number;

    fitnessGain: number;

    muscleMassGainKg: number;
}
