
import {
    createNeedsProfile,
} from "../needs";

import type {
    NeedsProfile,
} from "../needs";

import {
    createStarterInventory,
} from "../inventory/starterInventory";

import type {
    InventoryState,
} from "../inventory/types";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

import type {
    BodyComposition,
} from "./bodyTypes";

import type {
    MetabolismState,
} from "./metabolismTypes";

import type {
    LifestyleState,
} from "./lifestyleTypes";

import type {
    NutritionState,
} from "./nutritionTypes";

import {
    calculateBasalMetabolicRate,
} from "./metabolismCalculations";

import {
    calculateDailyEnergyExpenditure,
} from "./dailyEnergyCalculations";

import {
    getLifestyleMultiplier,
} from "./lifestyleCalculations";

import {
    createHealthState,
} from "./healthState";

import type {
    HealthState,
} from "./healthTypes";

import {
    DEFAULT_ACTIVITY,
} from "./activityTypes";

import type {
    PhysicalActivity,
} from "./activityTypes";

import {
    createPhysicalFatigue,
} from "./physicalFatigue";


export interface CharacterState {
    id: string;
    name: string;
    age: number;

    needs: NeedsProfile;
    health: HealthState;

    currentActivity: PhysicalActivity;

    /**
     * Накопленная физиологическая усталость.
     * Диапазон: от 0 до 100.
     */
    physicalFatigue: number;

    inventory: InventoryState;
    physical: PhysicalAttributes;
    body: BodyComposition;
    metabolism: MetabolismState;
    lifestyle: LifestyleState;
    nutrition: NutritionState;
}


export function createCharacter(
    id: string,
    name: string,
    age: number,
): CharacterState {
    if (!id.trim()) {
        throw new Error(
            "У персонажа должен быть идентификатор.",
        );
    }

    if (!name.trim()) {
        throw new Error(
            "У персонажа должно быть имя.",
        );
    }

    if (!Number.isInteger(age) || age < 18) {
        throw new Error(
            "Возраст персонажа должен быть не меньше 18 лет.",
        );
    }

    const body: BodyComposition = {
        heightCm: 165,
        weightKg: 58,
        fatMassKg: 16,
        muscleMassKg: 23,
    };

    const lifestyleLevel = "light";

    const lifestyle: LifestyleState = {
        level: lifestyleLevel,
        dailyActivityMinutes: 30,
    };

    const basalMetabolicRate =
        calculateBasalMetabolicRate(age, body);

    const dailyEnergyExpenditure =
        calculateDailyEnergyExpenditure(
            basalMetabolicRate,
            getLifestyleMultiplier(lifestyleLevel),
        );

    const metabolism: MetabolismState = {
        basalMetabolicRate,
        dailyEnergyExpenditure,
        calorieIntake: 0,
        calorieBalance: 0,
    };

    const physical: PhysicalAttributes = {
        strength: 25,
        endurance: 25,
        fitness: 30,
    };

    const nutrition: NutritionState = {
        dailyCalorieIntake: 0,
        lastDailyCalorieBalance: 0,
        accumulatedCalorieBalance: 0,
        processedCalorieBalance: 0,
        dailyElapsedMinutes: 0,
    };

    return {
        id,
        name,
        age,

        needs: createNeedsProfile(id),
        health: createHealthState(),

        currentActivity: DEFAULT_ACTIVITY,
        physicalFatigue: createPhysicalFatigue(),

        inventory: createStarterInventory(id),
        physical,
        body,
        metabolism,
        lifestyle,
        nutrition,
    };
}
