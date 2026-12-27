import type {
    HealthState,
    IllnessState,
    IllnessSeverity,
} from "./healthTypes";

import {
    calculateHealthStatus,
} from "./healthStatusCalculations";

function determineIllnessSeverity(
    severityValue: number,
): IllnessSeverity {
    if (severityValue >= 80) return "critical";
    if (severityValue >= 55) return "severe";
    if (severityValue >= 25) return "moderate";
    return "mild";
}

export function addIllness(
    health: HealthState,
    illness: Omit<IllnessState, "severity">,
): HealthState {
    if (
        !Number.isFinite(illness.severityValue) ||
        illness.severityValue < 0 ||
        illness.severityValue > 100
    ) {
        throw new Error(
            "Тяжесть заболевания должна находиться в диапазоне от 0 до 100.",
        );
    }

    if (
        !Number.isFinite(illness.recoveryProgress) ||
        illness.recoveryProgress < 0 ||
        illness.recoveryProgress > 100
    ) {
        throw new Error(
            "Прогресс восстановления должен находиться в диапазоне от 0 до 100.",
        );
    }

    if (!illness.id.trim()) {
        throw new Error(
            "У заболевания должен быть идентификатор.",
        );
    }

    if (!illness.name.trim()) {
        throw new Error(
            "У заболевания должно быть название.",
        );
    }

    if (health.illnesses.some((item) => item.id === illness.id)) {
        throw new Error(
            "Заболевание с таким идентификатором уже существует.",
        );
    }

    const newIllness: IllnessState = {
        ...illness,
        severity: determineIllnessSeverity(
            illness.severityValue,
        ),
    };

    const updatedHealth: HealthState = {
        ...health,
        illnesses: [
            ...health.illnesses,
            newIllness,
        ],
    };

    return {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };
}

export function removeIllness(
    health: HealthState,
    illnessId: string,
): HealthState {
    const updatedHealth: HealthState = {
        ...health,
        illnesses: health.illnesses.filter(
            (illness) => illness.id !== illnessId,
        ),
    };

    return {
        ...updatedHealth,
        status: calculateHealthStatus(updatedHealth),
    };
}