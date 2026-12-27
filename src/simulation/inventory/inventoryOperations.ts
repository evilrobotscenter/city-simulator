
import {
    getItemDefinition,
} from "./catalog";

import type {
    InventoryState,
} from "./types";

import type {
    LiquidContainer,
} from "../liquids/types";

export function addItem(
    inventory: InventoryState,
    itemId: string,
    quantity: number = 1,
): InventoryState {
    const definition = getItemDefinition(itemId);

    if (!definition) {
        throw new Error(
            `Предмет "${itemId}" не найден в каталоге.`,
        );
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(
            "Количество предметов должно быть положительным целым числом.",
        );
    }

    const items = inventory.items.map((item) => ({
        ...item,
    }));

    if (!definition.stackable) {
        for (let i = 0; i < quantity; i++) {
            items.push({
                itemId,
                quantity: 1,
            });
        }
    } else {
        let remaining = quantity;

        for (const item of items) {
            if (item.itemId !== itemId) {
                continue;
            }

            const available =
                definition.maxStack - item.quantity;

            const added = Math.min(available, remaining);

            item.quantity += added;
            remaining -= added;

            if (remaining === 0) {
                break;
            }
        }

        while (remaining > 0) {
            const added = Math.min(
                definition.maxStack,
                remaining,
            );

            items.push({
                itemId,
                quantity: added,
            });

            remaining -= added;
        }
    }

    return {
        ...inventory,
        items,
    };
}

export function removeItem(
    inventory: InventoryState,
    itemId: string,
    quantity: number = 1,
): InventoryState {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error(
            "Количество предметов должно быть положительным целым числом.",
        );
    }

    const totalQuantity = inventory.items
        .filter((item) => item.itemId === itemId)
        .reduce((total, item) => total + item.quantity, 0);

    if (totalQuantity < quantity) {
        throw new Error(
            `Недостаточно предметов "${itemId}" в инвентаре.`,
        );
    }

    let remaining = quantity;
    const items = [];

    for (const item of inventory.items) {
        if (item.itemId !== itemId || remaining === 0) {
            items.push({ ...item });
            continue;
        }

        const removed = Math.min(
            item.quantity,
            remaining,
        );

        remaining -= removed;

        if (item.quantity > removed) {
            items.push({
                ...item,
                quantity: item.quantity - removed,
            });
        }
    }

    return {
        ...inventory,
        items,
    };
}

export function getItemQuantity(
    inventory: InventoryState,
    itemId: string,
): number {
    return inventory.items
        .filter((item) => item.itemId === itemId)
        .reduce((total, item) => total + item.quantity, 0);
}

export function hasItem(
    inventory: InventoryState,
    itemId: string,
    quantity: number = 1,
): boolean {
    if (!Number.isInteger(quantity) || quantity <= 0) {
        return false;
    }

    return getItemQuantity(inventory, itemId) >= quantity;
}

export function addContainer(
    inventory: InventoryState,
    container: LiquidContainer,
): InventoryState {
    if (
        inventory.containers.some(
            (item) => item.containerId === container.containerId,
        )
    ) {
        throw new Error(
            `Ёмкость "${container.containerId}" уже находится в инвентаре.`,
        );
    }

    return {
        ...inventory,
        containers: [
            ...inventory.containers,
            { ...container },
        ],
    };
}

export function removeContainer(
    inventory: InventoryState,
    containerId: string,
): InventoryState {
    const exists = inventory.containers.some(
        (container) => container.containerId === containerId,
    );

    if (!exists) {
        throw new Error(
            `Ёмкость "${containerId}" не найдена в инвентаре.`,
        );
    }

    return {
        ...inventory,
        containers: inventory.containers.filter(
            (container) => container.containerId !== containerId,
        ),
    };
}

export function getContainer(
    inventory: InventoryState,
    containerId: string,
): LiquidContainer | undefined {
    return inventory.containers.find(
        (container) => container.containerId === containerId,
    );
}
