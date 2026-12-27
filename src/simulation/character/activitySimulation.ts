
import {
    updateNeed,
} from "../needs";

import {
    calculateCharacterLoad,
} from "./loadCalculations";

import {
    calculateActivityEnergyChange,
} from "./activityCalculations";

import type {
    CharacterState,
} from "./characterState";

import type {
    PhysicalActivity,
} from "./activityTypes";

export function applyActivityEnergy(
    character: CharacterState,
    activity: PhysicalActivity,
    durationMinutes: number,
    recoveryMultiplier: number = 1,
): CharacterState {
    if (
        !Number.isFinite(recoveryMultiplier) ||
        recoveryMultiplier < 0
    ) {
        throw new Error(
            "Коэффициент восстановления энергии должен быть неотрицательным числом.",
        );
    }

    const load = calculateCharacterLoad(
        character.inventory,
        character.physical,
    );

    const energyChange = calculateActivityEnergyChange({
        activity,
        loadPercentage: load.loadPercentage,
        durationMinutes,
    }) * recoveryMultiplier;

    const updatedNeeds = updateNeed(
        character.needs,
        "energy",
        -energyChange,
    );

    return {
        ...character,
        needs: updatedNeeds,
    };
}
