/**
 * Один фактор, влияющий на полезность действия.
 *
 * value — насколько действие подходит по этому фактору (0..100).
 * weight — насколько сильно фактор влияет на итоговую оценку (0..100).
 */
export interface UtilityFactor {
    id: string;
    value: number;
    weight: number;
}
