/**
 * Динамическое состояние чистоты отдельного помещения.
 *
 * Чистота не является свойством LocationDefinition:
 * она меняется во время игры и должна сохраняться отдельно.
 */
export interface RoomCondition {
    locationId: string;
    cleanliness: number;
}

/** Минимальная и максимальная чистота помещения. */
export const MIN_ROOM_CLEANLINESS = 0;
export const MAX_ROOM_CLEANLINESS = 100;

/** Чистота нового помещения по умолчанию. */
export const DEFAULT_ROOM_CLEANLINESS = 100;
