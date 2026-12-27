
import type {
    HealthState,
    IllnessState,
} from "./healthTypes";

import {
    calculateHealthStatus,
} from "./healthStatusCalculations";

function getRecoveryRate(
    illness: IllnessState,
    immunity: number,
): number {
    let baseRate: number;

    switch (illness.severity) {
        case "mild":
            baseRate = 2;
            break;

        case "moderate":
            baseRate = 1;
            break;

        case "severe":
            baseRate = 0.4;
            break;

        case "critical":
            baseRate = 0.1;
            break;
    }

    const immunityMultiplier = 0.5 + immunity / 100;

    return baseRate * immunityMultiplier;
}

export function recoverIllnesses(
    health: HealthState,
    elapsedHours: number,
): HealthState {
    if (
        !Number.isFinite(elapsedHours) ||
        elapsedHours < 0
    ) {
        throw new Error(
            "Продолжительность должна быть неотрицательным числом часов.",
        );
    }

    if (elapsedHours === 0 || health.illnesses.length === 0) {
        return health;
    }

    const illnesses: IllnessState[] = [];

    for (const illness of health.illnesses) {
        if (illness.requiresTreatment) {
            illnesses.push(illness);
            continue;
        }

        const recoveryProgress =
            illness.recoveryProgress +
            getRecoveryRate(illness, health.immunity) * elapsedHours;

        if (recoveryProgress >= 100) {
            continue;
        }

        illnesses.push({
            ...illness,
            recoveryProgress,
        });
    }

    const updatedHealth: HealthState = {
        ...health,
        illnesses,
    };

    return {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };
}
