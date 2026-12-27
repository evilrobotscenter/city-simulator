export type PhysicalActivity =
    | "standing"
    | "walking"
    | "running"
    | "cycling"
    | "resting"
    | "sleeping"
    | "training"
    | "cleaning"
    | "cooking";

export interface ActivityContext {
    activity: PhysicalActivity;
    loadPercentage: number;
    durationMinutes: number;
}

export const DEFAULT_ACTIVITY: PhysicalActivity = "standing";