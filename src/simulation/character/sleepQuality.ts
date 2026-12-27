
export type SleepSurface =
    | "bed"
    | "sofa"
    | "floor";

export interface SleepQuality {
    surface: SleepSurface;
    recoveryMultiplier: number;
    description: string;
}

export function calculateSleepQuality(
    surface: SleepSurface,
): SleepQuality {
    switch (surface) {
        case "bed":
            return {
                surface,
                recoveryMultiplier: 1,
                description: "Полноценный сон в кровати.",
            };

        case "sofa":
            return {
                surface,
                recoveryMultiplier: 0.75,
                description: "Сон на диване менее комфортен.",
            };

        case "floor":
            return {
                surface,
                recoveryMultiplier: 0.5,
                description: "Сон на полу плохо восстанавливает силы.",
            };
    }
}

export function calculateEnergyRecovery(
    elapsedHours: number,
    quality: SleepQuality,
): number {
    if (
        !Number.isFinite(elapsedHours) ||
        elapsedHours < 0
    ) {
        throw new Error(
            "Продолжительность сна должна быть неотрицательной.",
        );
    }

    const baseRecovery = elapsedHours * 5;

    return baseRecovery * quality.recoveryMultiplier;
}
