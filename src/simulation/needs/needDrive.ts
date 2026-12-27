import type {
    IndividualNeedSettings,
} from "./individualNeedsProfile";

/**
 * Рассчитывает мотивационное давление одной потребности.
 *
 * Удовлетворённость и настройки персонажа не изменяются.
 * Чувствительность 50 считается нейтральной: при ней давление
 * определяется только дефицитом и индивидуальной важностью.
 */
export function calculateNeedDrive(
    satisfaction: number,
    settings: IndividualNeedSettings,
): number {
    if (
        typeof satisfaction !== "number" ||
        !Number.isFinite(satisfaction) ||
        satisfaction < 0 ||
        satisfaction > 100
    ) {
        throw new Error(
            "Удовлетворённость потребности должна быть числом от 0 до 100.",
        );
    }

    if (typeof settings.enabled !== "boolean") {
        throw new Error(
            'Параметр "enabled" должен быть логическим значением.',
        );
    }

    for (const field of ["importance", "sensitivity"] as const) {
        const value = settings[field];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Параметр "${field}" должен быть числом от 0 до 100.`,
            );
        }
    }

    if (!settings.enabled) {
        return 0;
    }

    const deficit = 100 - satisfaction;
    const sensitivityMultiplier = settings.sensitivity / 50;

    const drive =
        deficit *
        (settings.importance / 100) *
        sensitivityMultiplier;

    return Math.max(0, Math.min(100, drive));
}
