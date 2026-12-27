import type {
    CharacterState,
} from "./characterState";

import {
    calculateCalorieBalance,
} from "./calorieCalculations";

const MINUTES_PER_DAY = 1440;

export function finalizeDailyNutrition(
    character: CharacterState,
): CharacterState {
    const elapsedRatio =
        character.nutrition.dailyElapsedMinutes /
        MINUTES_PER_DAY;

    const actualEnergyExpenditure = Math.round(
        character.metabolism.dailyEnergyExpenditure *
        elapsedRatio,
    );

    const dailyBalance = calculateCalorieBalance(
        character.nutrition.dailyCalorieIntake,
        actualEnergyExpenditure,
    );

    return {
        ...character,
        nutrition: {
            ...character.nutrition,
            dailyCalorieIntake: 0,
            dailyElapsedMinutes: 0,
            lastDailyCalorieBalance: dailyBalance,
            accumulatedCalorieBalance:
                character.nutrition.accumulatedCalorieBalance +
                dailyBalance,
        },
        metabolism: {
            ...character.metabolism,
            calorieIntake:
                character.nutrition.dailyCalorieIntake,
            calorieBalance: dailyBalance,
        },
    };
}