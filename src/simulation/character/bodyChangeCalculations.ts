const CALORIES_PER_KG_FAT = 7700;

export function calculateFatMassChange(
    accumulatedCalorieBalance: number,
): number {
    if (!Number.isFinite(accumulatedCalorieBalance)) {
        throw new Error(
            "Накопленный калорийный баланс должен быть числом.",
        );
    }

    return accumulatedCalorieBalance / CALORIES_PER_KG_FAT;
}