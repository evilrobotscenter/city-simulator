
export type LocationActionId =
    | "rest"
    | "sleep"
    | "walk"
    | "buy_ticket"
    | "buy_food"
    | "take_shower"
    | "use_service";

export interface LocationActionDefinition {
    id: LocationActionId;
    name: string;
    description: string;
    durationMinutes: number;
    enabled: boolean;
}

export interface LocationActionsState {
    locationId: string;
    actions: LocationActionDefinition[];
}
