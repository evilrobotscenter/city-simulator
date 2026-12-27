import {
    getLiquidDefinition,
} from "./catalog";

import type {
    LiquidContainer,
} from "./types";

export function fillContainer(
    container: LiquidContainer,
    liquidId: string,
    volumeMl: number,
): LiquidContainer {
    const liquid = getLiquidDefinition(liquidId);

    if (!liquid) {
        throw new Error(
            `Жидкость "${liquidId}" не найдена.`,
        );
    }

    if (
        !Number.isInteger(volumeMl) ||
        volumeMl <= 0
    ) {
        throw new Error(
            "Объём жидкости должен быть положительным целым числом.",
        );
    }

    if (container.liquidId && container.liquidId !== liquidId) {
        throw new Error(
            "Нельзя смешивать разные жидкости в одной ёмкости.",
        );
    }

    if (container.currentVolumeMl + volumeMl > container.capacityMl) {
        throw new Error(
            "Превышена вместимость ёмкости.",
        );
    }

    return {
        ...container,
        liquidId,
        currentVolumeMl: container.currentVolumeMl + volumeMl,
    };
}

export function emptyContainer(
    container: LiquidContainer,
): LiquidContainer {
    return {
        ...container,
        currentVolumeMl: 0,
        liquidId: null,
    };
}

export function consumeLiquid(
    container: LiquidContainer,
    volumeMl: number,
): LiquidContainer {
    if (
        !Number.isInteger(volumeMl) ||
        volumeMl <= 0
    ) {
        throw new Error(
            "Объём расходуемой жидкости должен быть положительным целым числом.",
        );
    }

    if (container.currentVolumeMl < volumeMl) {
        throw new Error(
            "В ёмкости недостаточно жидкости.",
        );
    }

    const remainingVolume =
        container.currentVolumeMl - volumeMl;

    return {
        ...container,
        currentVolumeMl: remainingVolume,
        liquidId: remainingVolume === 0
            ? null
            : container.liquidId,
    };
}

export function transferLiquid(
    source: LiquidContainer,
    target: LiquidContainer,
    volumeMl: number,
): {
    source: LiquidContainer;
    target: LiquidContainer;
    transferredMl: number;
} {
    if (
        !Number.isInteger(volumeMl) ||
        volumeMl <= 0
    ) {
        throw new Error(
            "Объём переливания должен быть положительным целым числом.",
        );
    }

    if (!source.liquidId || source.currentVolumeMl === 0) {
        throw new Error(
            "Исходная ёмкость пуста.",
        );
    }

    if (
        target.liquidId &&
        target.liquidId !== source.liquidId
    ) {
        throw new Error(
            "Нельзя смешивать разные жидкости.",
        );
    }

    const availableVolume = Math.min(
        volumeMl,
        source.currentVolumeMl,
        target.capacityMl - target.currentVolumeMl,
    );

    if (availableVolume <= 0) {
        throw new Error(
            "Невозможно перелить жидкость.",
        );
    }

    const updatedSource = consumeLiquid(
        source,
        availableVolume,
    );

    const updatedTarget = fillContainer(
        target,
        source.liquidId,
        availableVolume,
    );

    return {
        source: updatedSource,
        target: updatedTarget,
        transferredMl: availableVolume,
    };
}