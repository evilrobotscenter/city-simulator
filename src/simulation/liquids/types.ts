
export type LiquidCategory =
    | "water"
    | "fuel"
    | "alcohol"
    | "chemical"
    | "other";

export interface LiquidDefinition {
    id: string;
    name: string;
    category: LiquidCategory;
    drinkable: boolean;
    description: string;

    // Восстановление жажды за 250 мл.
    thirstRestore: number;

    // Калорийность на 250 мл.
    calories: number;
}

export interface LiquidContainer {
    containerId: string;
    capacityMl: number;
    currentVolumeMl: number;
    liquidId: string | null;
}

export interface LiquidTransferResult {
    transferredMl: number;
    remainingSourceMl: number;
    remainingTargetCapacityMl: number;
}
