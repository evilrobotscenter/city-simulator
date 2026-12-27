export interface NutritionState {
    dailyCalorieIntake: number;
    lastDailyCalorieBalance: number;
    accumulatedCalorieBalance: number;
    processedCalorieBalance: number;

    dailyElapsedMinutes: number;
}