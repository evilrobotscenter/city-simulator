
export type SleepingPlaceType =
    | "bed"
    | "sofa"
    | "floor";

export interface SleepingPlaceDefinition {
    type: SleepingPlaceType;
    name: string;
    description: string;
}

export interface SleepingPlaceState {
    id: string;
    type: SleepingPlaceType;
    locationId: string;
    available: boolean;
    occupiedByCharacterId: string | null;
}
