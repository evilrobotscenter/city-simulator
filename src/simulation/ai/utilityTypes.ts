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

/**
 * Вклад отдельного фактора в итоговую оценку.
 *
 * contribution — количество пунктов итоговой оценки,
 * которое фактор добавил с учётом своего веса.
 */
export interface UtilityFactorBreakdown {
    id: string;
    value: number;
    weight: number;
    contribution: number;
}

/**
 * Подробная расшифровка взвешенной оценки полезности.
 */
export interface UtilityScoreBreakdown {
    score: number;
    totalWeight: number;
    factors: UtilityFactorBreakdown[];
}
