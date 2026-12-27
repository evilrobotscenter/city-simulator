
import type {
    TrainingDiscipline,
} from "./trainingTypes";

/**
 * Влияние направления тренировок
 * на физические характеристики.
 *
 * Коэффициенты находятся в диапазоне 0–1.
 */
export interface TrainingDisciplineEffects {
    strength: number;
    endurance: number;
    fitness: number;
    muscleMass: number;
}

/**
 * Коэффициенты развития для каждого направления.
 */
export const TRAINING_DISCIPLINE_EFFECTS: Record<
    TrainingDiscipline,
    TrainingDisciplineEffects
> = {
    cardio: {
        strength: 0.05,
        endurance: 1,
        fitness: 0.8,
        muscleMass: 0.05,
    },

    strength: {
        strength: 1,
        endurance: 0.15,
        fitness: 0.45,
        muscleMass: 0.8,
    },

    bodyweight: {
        strength: 0.55,
        endurance: 0.55,
        fitness: 0.8,
        muscleMass: 0.45,
    },

    martial_arts: {
        strength: 0.45,
        endurance: 0.85,
        fitness: 0.85,
        muscleMass: 0.1,
    },
};

/**
 * Возвращает коэффициенты развития
 * для выбранного направления тренировок.
 */
export function getTrainingDisciplineEffects(
    discipline: TrainingDiscipline,
): TrainingDisciplineEffects {
    const effects =
        TRAINING_DISCIPLINE_EFFECTS[discipline];

    if (!effects) {
        throw new Error(
            "Неизвестное направление тренировок.",
        );
    }

    return { ...effects };
}
