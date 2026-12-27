export type LifestyleLevel =
    | "sedentary"
    | "light"
    | "moderate"
    | "active"
    | "very_active";

export interface LifestyleState {
    level: LifestyleLevel;
    dailyActivityMinutes: number;
}