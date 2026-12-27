
import type {
    HealthState,
} from "./healthTypes";

export function createHealthState(): HealthState {
    return {
        status: "healthy",

        constitution: 70,

        injuries: [],
        illnesses: [],

        immunity: 70,

        exhaustion: 0,

        lastUpdatedMinute: 0,
    };
}
