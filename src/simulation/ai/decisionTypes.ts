import type {
    UtilityFactor,
} from "./utilityTypes";

/**
 * Кандидат на действие, доступное персонажу в текущей ситуации.
 */
export interface DecisionCandidate {
    id: string;
    factors: readonly UtilityFactor[];
}

/**
 * Кандидат после расчёта полезности.
 */
export interface EvaluatedDecisionCandidate {
    id: string;
    score: number;
}

/**
 * Результат выбора действия.
 *
 * selected — лучший кандидат или null, если список пуст.
 * candidates — все кандидаты с рассчитанными оценками
 * в исходном порядке.
 */
export interface DecisionResult {
    selected: EvaluatedDecisionCandidate | null;
    candidates: EvaluatedDecisionCandidate[];
}
