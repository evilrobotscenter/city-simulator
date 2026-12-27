
import type {
    HealthState,
    InjuryState,
    InjurySeverity,
} from "./healthTypes";

import {
    calculateHealthStatus,
} from "./healthStatusCalculations";

function determineInjurySeverity(
    damage: number,
): InjurySeverity {
    if (damage >= 80) return "critical";
    if (damage >= 55) return "severe";
    if (damage >= 25) return "moderate";
    return "minor";
}

export function addInjury(
    health: HealthState,
    injury: Omit<InjuryState, "severity" | "recoveryProgress"> & {
        recoveryProgress?: number;
    },
): HealthState {
    if (
        !Number.isFinite(injury.damage) ||
        injury.damage <= 0 ||
        injury.damage > 100
    ) {
        throw new Error(
            "Повреждение должно находиться в диапазоне от 0 до 100.",
        );
    }

    if (
        !Number.isFinite(injury.pain) ||
        injury.pain < 0 ||
        injury.pain > 100
    ) {
        throw new Error(
            "Боль должна находиться в диапазоне от 0 до 100.",
        );
    }

    const recoveryProgress = injury.recoveryProgress ?? 0;

    if (
        !Number.isFinite(recoveryProgress) ||
        recoveryProgress < 0 ||
        recoveryProgress > 100
    ) {
        throw new Error(
            "Прогресс восстановления должен находиться в диапазоне от 0 до 100.",
        );
    }

    if (!injury.id.trim()) {
        throw new Error("У травмы должен быть идентификатор.");
    }

    if (!injury.name.trim()) {
        throw new Error("У травмы должно быть название.");
    }

    if (health.injuries.some((item) => item.id === injury.id)) {
        throw new Error("Травма с таким идентификатором уже существует.");
    }

    const newInjury: InjuryState = {
        ...injury,
        severity: determineInjurySeverity(injury.damage),
        recoveryProgress,
    };

    const updatedHealth: HealthState = {
        ...health,
        injuries: [
            ...health.injuries,
            newInjury,
        ],
    };

    return {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };
}

export function removeInjury(
    health: HealthState,
    injuryId: string,
): HealthState {
    const updatedHealth: HealthState = {
        ...health,
        injuries: health.injuries.filter(
            (injury) => injury.id !== injuryId,
        ),
    };

    return {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };
}

export function calculateTotalPain(
    health: HealthState,
): number {
    const totalPain = health.injuries.reduce(
        (total, injury) => total + injury.pain,
        0,
    );

    return Math.min(100, totalPain);
}
