
import type {
    HealthState,
    InjuryState,
} from "./healthTypes";

import {
    calculateHealthStatus,
} from "./healthStatusCalculations";

// Скорость восстановления за один игровой час.
const RECOVERY_RATES: Record<InjuryState["severity"], number> = {
    minor: 2,
    moderate: 1,
    severe: 0.4,
    critical: 0.1,
};

export function recoverInjuries(
    health: HealthState,
    elapsedHours: number,
): HealthState {
    if (
        !Number.isFinite(elapsedHours) ||
        elapsedHours < 0
    ) {
        throw new Error(
            "Время восстановления должно быть неотрицательным числом.",
        );
    }

    if (elapsedHours === 0 || health.injuries.length === 0) {
        return health;
    }

    const remainingInjuries: InjuryState[] = [];

    for (const injury of health.injuries) {
        // Кровотечение препятствует естественному заживлению.
        if (injury.bleeding) {
            remainingInjuries.push(injury);
            continue;
        }

        // Критические травмы требуют медицинской помощи.
        if (
            injury.severity === "critical" &&
            injury.requiresTreatment
        ) {
            remainingInjuries.push(injury);
            continue;
        }

        const recoveryRate = RECOVERY_RATES[injury.severity];

        const newProgress = Math.min(
            100,
            injury.recoveryProgress + recoveryRate * elapsedHours,
        );

        // Полностью зажившую травму больше не храним.
        if (newProgress >= 100) {
            continue;
        }

        remainingInjuries.push({
            ...injury,
            recoveryProgress: newProgress,
        });
    }

    const updatedHealth: HealthState = {
        ...health,
        injuries: remainingInjuries,
    };

    return {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };
}
