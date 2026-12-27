/**
 * Динамическое состояние чистоты отдельного помещения.
 *
 * Чистота и грязная посуда не являются свойствами LocationDefinition:
 * они меняются во время игры и хранятся отдельно.
 */
export interface RoomCondition {
    locationId: string;
    cleanliness: number;
    /** Количество единиц грязной посуды, ожидающей мытья. */
    dirtyDishes: number;
}

/** Минимальная и максимальная чистота помещения. */
export const MIN_ROOM_CLEANLINESS = 0;
export const MAX_ROOM_CLEANLINESS = 100;

/** Чистота нового помещения по умолчанию. */
export const DEFAULT_ROOM_CLEANLINESS = 100;

/** Количество грязной посуды в новом помещении. */
export const DEFAULT_DIRTY_DISHES = 0;
