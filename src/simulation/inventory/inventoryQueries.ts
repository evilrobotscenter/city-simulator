import {
    getItemDefinition,
} from "./catalog";

import {
    getLiquidDefinition,
} from "../liquids";

import type {
    InventoryState,
} from "./types";

export interface InventoryItemDetails {
    itemId: string;
    name: string;
    description: string;
    category: string;
    quantity: number;
    totalWeight: number;
    unitPrice: number;
    totalPrice: number;
}

export interface InventoryContainerDetails {
    containerId: string;
    liquidName: string | null;
    liquidDescription: string | null;
    capacityMl: number;
    currentVolumeMl: number;
    fillPercentage: number;
}

export function getInventoryDetails(
    inventory: InventoryState,
): InventoryItemDetails[] {
    return inventory.items.map((item) => {
        const definition = getItemDefinition(item.itemId);

        if (!definition) {
            throw new Error(
                `Предмет "${item.itemId}" отсутствует в каталоге.`,
            );
        }

        return {
            itemId: item.itemId,
            name: definition.name,
            description: definition.description,
            category: definition.category,
            quantity: item.quantity,
            totalWeight: definition.weight * item.quantity,
            unitPrice: definition.price,
            totalPrice: definition.price * item.quantity,
        };
    });
}

export function getInventoryContainersDetails(
    inventory: InventoryState,
): InventoryContainerDetails[] {
    return inventory.containers.map((container) => {
        const liquid = container.liquidId
            ? getLiquidDefinition(container.liquidId)
            : undefined;

        return {
            containerId: container.containerId,
            liquidName: liquid?.name ?? null,
            liquidDescription: liquid?.description ?? null,
            capacityMl: container.capacityMl,
            currentVolumeMl: container.currentVolumeMl,
            fillPercentage: Math.round(
                container.currentVolumeMl / container.capacityMl * 100,
            ),
        };
    });
}

export function getInventoryTotalWeight(
    inventory: InventoryState,
): number {
    const itemsWeight = getInventoryDetails(inventory).reduce(
        (total, item) => total + item.totalWeight,
        0,
    );

    const liquidsWeight = inventory.containers.reduce(
        (total, container) => total + container.currentVolumeMl / 1000,
        0,
    );

    return Math.round(
        (itemsWeight + liquidsWeight) * 100,
    ) / 100;
}

export function getInventoryTotalValue(
    inventory: InventoryState,
): number {
    return getInventoryDetails(inventory).reduce(
        (total, item) => total + item.totalPrice,
        0,
    );
}