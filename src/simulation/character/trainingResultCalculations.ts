import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    TrainingSession,
    TrainingResult,
} from "./trainingTypes";

import {
    calculateTrainingLoad,
} from "./trainingCalculations";

import {
    calculateTrainingAttributeGain,
} from "./trainingProgression";

import {
    getTrainingDisciplineEffects,
} from "./trainingDisciplineCalculations";

import {
    calculateTrainingFatigue,
} from "./trainingFatigue";

/**
 * Рассчитывает результат тренировочной сессии.
 */
export function calculateTrainingResult(
    session: TrainingSession,
    physical: PhysicalAttributes,
): TrainingResult {
    const load = calculateTrainingLoad(session);

    const effects = getTrainingDisciplineEffects(
        session.discipline,
    );

    const strengthGain = calculateTrainingAttributeGain(
        physical.strength,
        load * effects.strength,
    );

    const enduranceGain = calculateTrainingAttributeGain(
        physical.endurance,
        load * effects.endurance,
    );

    const fitnessGain = calculateTrainingAttributeGain(
        physical.fitness,
        load * effects.fitness,
    );

    // Мышечная масса рассчитывается отдельно от силы.
    const muscleMassGainKg =
        Math.round(
            load *
            effects.muscleMass *
            0.05 *
            1000,
        ) / 1000;

    // Усталость рассчитывается отдельной системой.
    const fatigueGenerated = calculateTrainingFatigue(
        session,
        physical,
    );

    return {
        discipline: session.discipline,
        durationMinutes: session.durationMinutes,
        intensity: session.intensity,
        fatigueGenerated,
        strengthGain,
        enduranceGain,
        fitnessGain,
        muscleMassGainKg,
    };
}