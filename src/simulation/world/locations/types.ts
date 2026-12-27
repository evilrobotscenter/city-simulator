
export type LocationType =
    | "district"
    | "building"
    | "room"
    | "street"
    | "park"
    | "beach"
    | "forest"
    | "mountain"
    | "facility";

/**
 * Назначение помещения.
 * Используется для проверки доступности бытовых действий.
 */
export type RoomPurpose =
    | "kitchen"
    | "bedroom"
    | "bathroom"
    | "living_room";

export interface LocationDefinition {
    id: string;
    name: string;
    description: string;
    type: LocationType;
    parentLocationId: string | null;
    accessible: boolean;

    /**
     * Назначение помещения.
     * Заполняется только для локаций типа room.
     */
    purpose?: RoomPurpose;
}
