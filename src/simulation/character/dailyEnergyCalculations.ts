export function calculateDailyEnergyExpenditure(
    basalMetabolicRate: number,
    activityMultiplier: number,
): number {
    if (basalMetabolicRate <= 0) {
        throw new Error(
            "Базовый обмен должен быть положительным.",
        );
    }

    if (activityMultiplier < 1) {
        throw new Error(
            "Коэффициент активности не может быть меньше 1.",
        );
    }

    return Math.round(
        basalMetabolicRate * activityMultiplier,
    );
}