export interface CharacterLocationState {
    characterId: string;
    currentLocationId: string;
}

export interface MovementResult {
    success: boolean;
    message: string;
    fromLocationId: string;
    toLocationId: string;

    /**
     * Расстояние перемещения в метрах.
     */
    distanceMeters?: number;

    /**
     * Время перемещения в минутах.
     */
    durationMinutes?: number;
}