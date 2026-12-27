import type {
    HealthState,
    HealthStatus,
} from "./healthTypes";

export function calculateHealthStatus(
    health: HealthState,
): HealthStatus {
    // Критические травмы или заболевания
    const hasCriticalInjury = health.injuries.some(
        (injury) => injury.severity === "critical",
    );

    const hasCriticalIllness = health.illnesses.some(
        (illness) => illness.severity === "critical",
    );

    if (hasCriticalInjury || hasCriticalIllness) {
        return "critical";
    }

    // Есть травмы
    if (health.injuries.length > 0) {
        return "injured";
    }

    // Есть заболевания
    if (health.illnesses.length > 0) {
        return "ill";
    }

    // Персонаж восстанавливается
    if (health.status === "recovering") {
        return "recovering";
    }

    return "healthy";
}