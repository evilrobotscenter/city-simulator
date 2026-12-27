import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    BodyComposition,
} from "./bodyTypes";

import type {
    TrainingResult,
} from "./trainingTypes";

import {
    applyTrainingAttributeGain,
} from "./trainingProgression";

/**
 * Результат применения тренировки к персонажу.
 */
export interface TrainingApplicationResult {
    physical: PhysicalAttributes;
    body: BodyComposition;
}

/**
 * Проверяет корректность состава тела.
 */
function validateBodyComposition(
    body: BodyComposition,
): void {
    const values = [
        body.heightCm,
        body.weightKg,
        body.fatMassKg,
        body.muscleMassKg,
    ];

    if (!values.every(Number.isFinite)) {
        throw new Error(
            "Параметры состава тела должны быть конечными числами.",
        );
    }

    if (
        body.heightCm <= 0 ||
        body.weightKg <= 0 ||
        body.fatMassKg < 0 ||
        body.muscleMassKg < 0
    ) {
        throw new Error(
            "Обнаружены некорректные параметры состава тела.",
        );
    }

    if (
        body.fatMassKg + body.muscleMassKg >=
        body.weightKg
    ) {
        throw new Error(
            "Масса жира и мышц не может быть равна или превышать общий вес.",
        );
    }
}

/**
 * Проверяет приросты, полученные после тренировки.
 */
function validateTrainingResult(
    result: TrainingResult,
): void {
    const gains = [
        result.strengthGain,
        result.enduranceGain,
        result.fitnessGain,
        result.muscleMassGainKg,
    ];

    if (
        !gains.every(
            gain => Number.isFinite(gain) && gain >= 0,
        )
    ) {
        throw new Error(
            "Приросты после тренировки должны быть неотрицательными числами.",
        );
    }
}

/**
 * Применяет результат тренировки к персонажу.
 */
export function applyTrainingResult(
    physical: PhysicalAttributes,
    body: BodyComposition,
    result: TrainingResult,
): TrainingApplicationResult {
    validateBodyComposition(body);
    validateTrainingResult(result);

    const updatedPhysical = applyTrainingAttributeGain(
        physical,
        "strength",
        result.strengthGain,
    );

    const updatedPhysicalWithEndurance =
        applyTrainingAttributeGain(
            updatedPhysical,
            "endurance",
            result.enduranceGain,
        );

    const updatedPhysicalWithFitness =
        applyTrainingAttributeGain(
            updatedPhysicalWithEndurance,
            "fitness",
            result.fitnessGain,
        );

    const muscleMassGain =
        result.muscleMassGainKg;

    const updatedBody: BodyComposition = {
        ...body,

        muscleMassKg: Math.round(
            (body.muscleMassKg + muscleMassGain) * 1000,
        ) / 1000,

        weightKg: Math.round(
            (body.weightKg + muscleMassGain) * 1000,
        ) / 1000,
    };

    validateBodyComposition(updatedBody);

    return {
        physical: updatedPhysicalWithFitness,
        body: updatedBody,
    };
}