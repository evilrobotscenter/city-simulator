import type {
    ActivityContext,
    PhysicalActivity,
} from "./activityTypes";

const ACTIVITY_ENERGY_RATES: Record<PhysicalActivity, number> = {
    standing: 0.3,
    walking: 1.5,
    running: 4,
    cycling: 1,
    resting: -2,
    sleeping: -5,
    training: 0,
    cleaning: 2,
    cooking: 1,
};

export function calculateActivityEnergyChange(
    context: ActivityContext,
): number {
    if (
        !Number.isFinite(context.durationMinutes) ||
        context.durationMinutes < 0
    ) {
        throw new Error(
            "Продолжительность активности должна быть неотрицательным числом.",
        );
    }

    if (
        !Number.isFinite(context.loadPercentage) ||
        context.loadPercentage < 0
    ) {
        throw new Error(
            "Процент нагрузки должен быть неотрицательным числом.",
        );
    }

    const baseRate = ACTIVITY_ENERGY_RATES[context.activity];

    const loadMultiplier = 1 + Math.min(
        context.loadPercentage,
        150,
    ) / 100;

    const energyChange =
        baseRate * loadMultiplier *
        (context.durationMinutes / 60);

    return Math.round(energyChange * 100) / 100;
}