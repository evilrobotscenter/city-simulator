import type {
    LifestyleLevel,
} from "./lifestyleTypes";

const ACTIVITY_MULTIPLIERS: Record<LifestyleLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9,
};

export function getLifestyleMultiplier(
    level: LifestyleLevel,
): number {
    return ACTIVITY_MULTIPLIERS[level];
}