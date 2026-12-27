import type {
    LiquidContainer,
} from "./types";

export function createLiquidContainer(
    containerId: string,
    capacityMl: number,
): LiquidContainer {
    if (!containerId.trim()) {
        throw new Error(
            "У ёмкости должен быть идентификатор.",
        );
    }

    if (
        !Number.isInteger(capacityMl) ||
        capacityMl <= 0
    ) {
        throw new Error(
            "Вместимость должна быть положительным целым числом.",
        );
    }

    return {
        containerId,
        capacityMl,
        currentVolumeMl: 0,
        liquidId: null,
    };
}

export function createWaterBottle(
    containerId: string,
): LiquidContainer {
    return createLiquidContainer(
        containerId,
        500,
    );
}