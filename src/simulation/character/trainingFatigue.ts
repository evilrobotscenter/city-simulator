import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    TrainingSession,
} from "./trainingTypes";

import {
    calculateTrainingLoad,
} from "./trainingCalculations";

/**
 * Базовые коэффициенты утомления
 * для разных направлений тренировок.
 */
const DISCIPLINE_FATIGUE_MULTIPLIERS = {
    cardio: 0.9,
    strength: 1.1,
    bodyweight: 1,
    martial_arts: 1.3,
} as const;

/**
 * Рассчитывает устойчивость персонажа к усталости.
 *
 * Выносливость и физическая форма уменьшают
 * утомление от одинаковой тренировочной нагрузки.
 */
export function calculateTrainingFatigueResistance(
    physical: PhysicalAttributes,
): number {
    const attributes = [
        physical.strength,
        physical.endurance,
        physical.fitness,
    ];

    if (
        !attributes.every(
            value =>
                Number.isFinite(value) &&
                value >= 0 &&
                value <= 100,
        )
    ) {
        throw new Error(
            "Физические характеристики должны находиться в диапазоне от 0 до 100.",
        );
    }

    const averageResistance =
        (physical.endurance + physical.fitness) / 2;

    return 1 - averageResistance * 0.003;
}

/**
 * Рассчитывает усталость после тренировки.
 */
export function calculateTrainingFatigue(
    session: TrainingSession,
    physical: PhysicalAttributes,
): number {
    const load = calculateTrainingLoad(session);

    const disciplineMultiplier =
        DISCIPLINE_FATIGUE_MULTIPLIERS[
            session.discipline
        ];

    if (disciplineMultiplier === undefined) {
        throw new Error(
            "Неизвестное направление тренировки.",
        );
    }

    const resistance =
        calculateTrainingFatigueResistance(physical);

    const fatigue =
        load *
        10 *
        disciplineMultiplier *
        resistance;

    return Math.round(fatigue * 100) / 100;
}