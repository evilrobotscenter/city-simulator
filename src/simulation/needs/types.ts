export interface CharacterNeeds {
    hunger: number;
    thirst: number;
    energy: number;
    hygiene: number;
    mood: number;
    health: number;
}

export type NeedType =
    | "hunger"
    | "thirst"
    | "energy"
    | "hygiene"
    | "mood"
    | "health";

export interface NeedChange {
    need: NeedType;
    amount: number;
}

export interface NeedsProfile {
    characterId: string;
    needs: CharacterNeeds;
    lastUpdatedMinute: number;
}