import type {
    CharacterState,
} from "./characterState";

import {
    finalizeDailyNutrition,
} from "./dailyNutritionSimulation";

import {
    applyBodyChange,
} from "./bodyChangeSimulation";

export function processDailyPhysiology(
    character: CharacterState,
): CharacterState {
    let updatedCharacter = finalizeDailyNutrition(
        character,
    );

    updatedCharacter = applyBodyChange(
        updatedCharacter,
    );

    return updatedCharacter;
}