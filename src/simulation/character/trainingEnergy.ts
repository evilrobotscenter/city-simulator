import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    TrainingSession,
} from "./trainingTypes";

import type {
    InventoryState,
} from "../inventory";

import {
    calculateCharacterLoad,
} from "./loadCalculations";

import {
    calculateTrainingLoad,
} from "./trainingCalculations";

import {
    calculateTrainingFatigueResistance,
} from "./trainingFatigue";

/**
 * Базовый расход энергии за одну единицу нагрузки.
 */
const BASE_ENERGY_COST = 4;

/**
 * Множители расхода энергии для направлений тренировок.
 */
const DISCIPLINE_ENERGY_MULTIPLIERS = {
    cardio: 1,
    strength: 1.1,
    bodyweight: 1,
    martial_arts: 1.4,
} as const;

/**
 * Рассчитывает расход энергии во время тренировки.
 *
 * Возвращает количество пунктов энергии,
 * которое необходимо вычесть из потребностей персонажа.
 */
export function calculateTrainingEnergyCost(
    session: TrainingSession,
    physical: PhysicalAttributes,
    inventory: InventoryState,
): number {
    const trainingLoad = calculateTrainingLoad(session);

    const disciplineMultiplier =
        DISCIPLINE_ENERGY_MULTIPLIERS[
            session.discipline
        ];

    if (disciplineMultiplier === undefined) {
        throw new Error(
            "Неизвестное направление тренировки.",
        );
    }

    const characterLoad = calculateCharacterLoad(
        inventory,
        physical,
    );

    // Дополнительная нагрузка от переносимого веса.
    const inventoryMultiplier =
        1 + Math.min(
            characterLoad.loadPercentage,
            150,
        ) / 200;

    // Подготовленный персонаж расходует меньше энергии
    // при выполнении одинаковой тренировочной нагрузки.
    const physicalResistance =
        calculateTrainingFatigueResistance(physical);

    const energyCost =
        trainingLoad *
        BASE_ENERGY_COST *
        disciplineMultiplier *
        inventoryMultiplier *
        physicalResistance;

    return Math.round(energyCost * 100) / 100;
}