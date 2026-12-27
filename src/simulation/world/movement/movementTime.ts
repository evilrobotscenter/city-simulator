
/**
 * Доступные способы передвижения.
 */
export type MovementMode =
    | "walking"
    | "running"
    | "bicycle";

/**
 * Скорость передвижения в километрах в час.
 */
export const MOVEMENT_SPEEDS: Record<MovementMode, number> = {
    walking: 5,
    running: 10,
    bicycle: 15,
};

/**
 * Насколько усталость влияет на каждый способ передвижения.
 *
 * 0 — не влияет.
 * 1 — влияет полностью.
 */
const FATIGUE_SENSITIVITY: Record<MovementMode, number> = {
    walking: 0.35,
    running: 1,
    bicycle: 0.6,
};

/**
 * Способ передвижения по умолчанию.
 */
export const DEFAULT_MOVEMENT_MODE: MovementMode = "walking";

/**
 * Скорость обычной ходьбы.
 */
export const DEFAULT_WALKING_SPEED_KMH =
    MOVEMENT_SPEEDS.walking;

/**
 * Рассчитывает скорость с учётом усталости.
 */
export function calculateEffectiveMovementSpeed(
    mode: MovementMode,
    physicalEfficiency: number = 1,
): number {
    if (
        !Number.isFinite(physicalEfficiency) ||
        physicalEfficiency < 0 ||
        physicalEfficiency > 1
    ) {
        throw new Error(
            "Эффективность должна находиться от 0 до 1.",
        );
    }

    const sensitivity = FATIGUE_SENSITIVITY[mode];

    const efficiencyMultiplier =
        1 - (1 - physicalEfficiency) * sensitivity;

    return MOVEMENT_SPEEDS[mode] * efficiencyMultiplier;
}

/**
 * Возвращает базовую скорость выбранного способа передвижения.
 */
export function getMovementSpeed(
    mode: MovementMode,
): number {
    return MOVEMENT_SPEEDS[mode];
}

/**
 * Рассчитывает время перемещения между локациями.
 *
 * Второй аргумент может быть способом передвижения
 * или скоростью в км/ч для обратной совместимости.
 *
 * Третий аргумент — физическая эффективность персонажа.
 */
export function calculateMovementTime(
    distanceMeters: number,
    modeOrSpeed: MovementMode | number = DEFAULT_MOVEMENT_MODE,
    physicalEfficiency: number = 1,
): number {
    if (
        !Number.isFinite(distanceMeters) ||
        distanceMeters < 0
    ) {
        throw new Error(
            "Расстояние должно быть неотрицательным числом.",
        );
    }

    if (
        !Number.isFinite(physicalEfficiency) ||
        physicalEfficiency < 0 ||
        physicalEfficiency > 1
    ) {
        throw new Error(
            "Эффективность должна находиться от 0 до 1.",
        );
    }

    let speedKmh: number;

    if (typeof modeOrSpeed === "number") {
        speedKmh = modeOrSpeed;
    } else {
        speedKmh = calculateEffectiveMovementSpeed(
            modeOrSpeed,
            physicalEfficiency,
        );
    }

    if (
        !Number.isFinite(speedKmh) ||
        speedKmh <= 0
    ) {
        throw new Error(
            "Скорость должна быть положительным числом.",
        );
    }

    if (distanceMeters === 0) {
        return 0;
    }

    const distanceKilometers = distanceMeters / 1000;
    const timeHours = distanceKilometers / speedKmh;
    const timeMinutes = timeHours * 60;

    return Math.ceil(timeMinutes);
}
