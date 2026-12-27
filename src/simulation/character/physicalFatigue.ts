
/**
 * Максимальный уровень физиологической усталости.
 */
export const MAX_PHYSICAL_FATIGUE = 100;

/**
 * Уровень, при котором персонаж отказывается тренироваться.
 */
export const EXCESSIVE_FATIGUE_THRESHOLD = 80;

/**
 * Создаёт начальное значение физиологической усталости.
 */
export function createPhysicalFatigue(): number {
    return 0;
}

/**
 * Добавляет физиологическую усталость.
 */
export function applyPhysicalFatigue(
    currentFatigue: number,
    fatigueGenerated: number,
): number {
    validateFatigue(currentFatigue);

    if (
        !Number.isFinite(fatigueGenerated) ||
        fatigueGenerated < 0
    ) {
        throw new Error(
            "Полученная усталость должна быть неотрицательным числом.",
        );
    }

    return Math.min(
        MAX_PHYSICAL_FATIGUE,
        Math.round(
            (currentFatigue + fatigueGenerated) * 100,
        ) / 100,
    );
}

/**
 * Уменьшает физиологическую усталость.
 */
export function recoverPhysicalFatigue(
    currentFatigue: number,
    recoveryAmount: number,
): number {
    validateFatigue(currentFatigue);

    if (
        !Number.isFinite(recoveryAmount) ||
        recoveryAmount < 0
    ) {
        throw new Error(
            "Восстановление должно быть неотрицательным числом.",
        );
    }

    return Math.max(
        0,
        Math.round(
            (currentFatigue - recoveryAmount) * 100,
        ) / 100,
    );
}

/**
 * Проверяет, может ли персонаж начать тренировку.
 */
export function hasExcessivePhysicalFatigue(
    fatigue: number,
): boolean {
    validateFatigue(fatigue);

    return fatigue >= EXCESSIVE_FATIGUE_THRESHOLD;
}

function validateFatigue(fatigue: number): void {
    if (
        !Number.isFinite(fatigue) ||
        fatigue < 0 ||
        fatigue > MAX_PHYSICAL_FATIGUE
    ) {
        throw new Error(
            "Физиологическая усталость должна находиться в диапазоне от 0 до 100.",
        );
    }
}
