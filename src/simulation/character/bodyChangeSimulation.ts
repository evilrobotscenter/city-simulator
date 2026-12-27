import type {
    CharacterState,
} from "./characterState";

import {
    calculateFatMassChange,
} from "./bodyChangeCalculations";

export function applyBodyChange(
    character: CharacterState,
): CharacterState {
    const newCalorieBalance =
        character.nutrition.accumulatedCalorieBalance -
        character.nutrition.processedCalorieBalance;

    const fatMassChange = calculateFatMassChange(
        newCalorieBalance,
    );

    const newFatMass = Math.max(
        0,
        character.body.fatMassKg + fatMassChange,
    );

    const actualFatMassChange =
        newFatMass - character.body.fatMassKg;

    return {
        ...character,
        body: {
            ...character.body,
            fatMassKg: newFatMass,
            weightKg: Math.max(
                0,
                character.body.weightKg + actualFatMassChange,
            ),
        },
        nutrition: {
            ...character.nutrition,
            processedCalorieBalance:
                character.nutrition.accumulatedCalorieBalance,
        },
    };
}