import type {
    CharacterState,
} from "./characterState";

export function addCalories(
    character: CharacterState,
    calories: number,
): CharacterState {
    if (
        !Number.isFinite(calories) ||
        calories < 0
    ) {
        throw new Error(
            "Количество калорий должно быть неотрицательным.",
        );
    }

    return {
        ...character,
        nutrition: {
            ...character.nutrition,
            dailyCalorieIntake:
                character.nutrition.dailyCalorieIntake + calories,
        },
    };
}