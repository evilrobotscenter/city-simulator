
import type {
    LiquidContainer,
} from "../liquids/types";

export type ItemCategory =
    | "food"
    | "drink"
    | "clothing"
    | "hygiene"
    | "medicine"
    | "misc";

export interface MedicalProperties {
    stopsBleeding?: boolean;
    painReduction?: number;
    recoveryBonus?: number;
    treatsInfection?: boolean;
}

export interface ItemDefinition {
    id: string;
    name: string;
    description: string;
    category: ItemCategory;
    stackable: boolean;
    maxStack: number;
    weight: number;
    price: number;
    calories?: number;
    hungerRestore?: number;
    medical?: MedicalProperties;
}

export interface InventoryItem {
    itemId: string;
    quantity: number;
}

export interface InventoryState {
    characterId: string;
    items: InventoryItem[];
    containers: LiquidContainer[];
}
