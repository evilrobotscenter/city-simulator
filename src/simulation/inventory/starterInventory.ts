import {
    addItem,
} from "./inventoryOperations";

import {
    createInventory,
} from "./inventoryState";

import {
    createWaterBottle,
    fillContainer,
} from "../liquids";

import {
    addContainer,
} from "./inventoryOperations";

import type {
    InventoryState,
} from "./types";

export function createStarterInventory(
    characterId: string,
): InventoryState {
    let inventory = createInventory(characterId);

    inventory = addItem(inventory, "sandwich", 1);
    inventory = addItem(inventory, "soap", 1);

    let waterBottle = createWaterBottle(
        `${characterId}-water-bottle-1`,
    );

    waterBottle = fillContainer(
        waterBottle,
        "water",
        500,
    );

    inventory = addContainer(
        inventory,
        waterBottle,
    );

    return inventory;
}