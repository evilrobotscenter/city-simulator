export interface LocationConnection {
    fromLocationId: string;
    toLocationId: string;
    bidirectional: boolean;

    /**
     * Расстояние между локациями в метрах.
     */
    distanceMeters: number;
}