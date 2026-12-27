import type {
    InventoryState,
} from "./types";

export function createInventory(
    characterId: string,
): InventoryState {
    if (!characterId.trim()) {
        throw new Error(
            "Для инвентаря нужен идентификатор персонажа.",
        );
    }

    return {
        characterId,
        items: [],
        containers: [],
    };
}