
export type InjurySeverity =
    | "minor"
    | "moderate"
    | "severe"
    | "critical";

export type IllnessSeverity =
    | "mild"
    | "moderate"
    | "severe"
    | "critical";

export type HealthStatus =
    | "healthy"
    | "injured"
    | "ill"
    | "recovering"
    | "critical";

export interface InjuryState {
    id: string;
    name: string;
    description: string;
    severity: InjurySeverity;
    damage: number;
    bleeding: boolean;
    pain: number;
    occurredAt: number;
    requiresTreatment: boolean;
    recoveryProgress: number;
}

export interface IllnessState {
    id: string;
    name: string;
    description: string;
    severity: IllnessSeverity;
    severityValue: number;
    contractedAt: number;
    contagious: boolean;
    recoveryProgress: number;
    requiresTreatment: boolean;
}

export interface HealthState {
    status: HealthStatus;
    constitution: number;
    injuries: InjuryState[];
    illnesses: IllnessState[];
    immunity: number;
    exhaustion: number;
    lastUpdatedMinute: number;
}
