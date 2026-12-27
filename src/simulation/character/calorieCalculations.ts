
export function calculateCalorieBalance(
    calorieIntake: number,
    dailyEnergyExpenditure: number,
): number {
    if (
        !Number.isFinite(calorieIntake) ||
        calorieIntake < 0
    ) {
        throw new Error(
            "Потребление калорий должно быть неотрицательным.",
        );
    }

    if (
        !Number.isFinite(dailyEnergyExpenditure) ||
        dailyEnergyExpenditure < 0
    ) {
        throw new Error(
            "Расход калорий должен быть неотрицательным.",
        );
    }

    return calorieIntake - dailyEnergyExpenditure;
}
