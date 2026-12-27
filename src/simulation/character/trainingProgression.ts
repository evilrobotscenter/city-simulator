
import type {
    PhysicalAttributes,
} from "./physicalTypes";

/**
 * Настройки скорости развития характеристик.
 */
export interface TrainingProgressionConfig {
    baseGainPerLoad: number;
    minimumGainMultiplier: number;
}

/**
 * Стандартные настройки прогрессии.
 */
export const DEFAULT_TRAINING_PROGRESSION: TrainingProgressionConfig = {
    baseGainPerLoad: 0.1,
    minimumGainMultiplier: 0.2,
};

/**
 * Рассчитывает коэффициент развития характеристики.
 *
 * Чем выше текущий показатель, тем медленнее рост.
 */
export function calculateTrainingGainMultiplier(
    attributeValue: number,
    config: TrainingProgressionConfig = DEFAULT_TRAINING_PROGRESSION,
): number {
    if (
        !Number.isFinite(attributeValue) ||
        attributeValue < 0 ||
        attributeValue > 100
    ) {
        throw new Error(
            "Характеристика должна находиться от 0 до 100.",
        );
    }

    if (
        !Number.isFinite(config.baseGainPerLoad) ||
        config.baseGainPerLoad <= 0 ||
        !Number.isFinite(config.minimumGainMultiplier) ||
        config.minimumGainMultiplier <= 0 ||
        config.minimumGainMultiplier > 1
    ) {
        throw new Error(
            "Некорректные настройки прогрессии.",
        );
    }

    const multiplier = 1 - attributeValue / 100;

    return Math.max(
        config.minimumGainMultiplier,
        multiplier,
    );
}

/**
 * Рассчитывает прирост физической характеристики.
 */
export function calculateTrainingAttributeGain(
    attributeValue: number,
    trainingLoad: number,
    config: TrainingProgressionConfig = DEFAULT_TRAINING_PROGRESSION,
): number {
    if (
        !Number.isFinite(trainingLoad) ||
        trainingLoad < 0
    ) {
        throw new Error(
            "Тренировочная нагрузка должна быть неотрицательной.",
        );
    }

    const multiplier = calculateTrainingGainMultiplier(
        attributeValue,
        config,
    );

    const gain =
        trainingLoad *
        config.baseGainPerLoad *
        multiplier;

    return Math.round(gain * 1000) / 1000;
}

/**
 * Ограничивает физическую характеристику диапазоном 0–100.
 */
export function applyTrainingAttributeGain(
    attributes: PhysicalAttributes,
    attribute: keyof PhysicalAttributes,
    gain: number,
): PhysicalAttributes {
    if (!Number.isFinite(gain) || gain < 0) {
        throw new Error(
            "Прирост характеристики должен быть неотрицательным.",
        );
    }

    return {
        ...attributes,
        [attribute]: Math.min(
            100,
            attributes[attribute] + gain,
        ),
    };
}
