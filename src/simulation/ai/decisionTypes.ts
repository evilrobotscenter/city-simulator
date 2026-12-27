import type {
    UtilityFactor,
    UtilityScoreBreakdown,
} from "./utilityTypes";

/**
 * Кандидат на действие, доступное персонажу в текущей ситуации.
 */
export interface DecisionCandidate {
    id: string;
    factors: readonly UtilityFactor[];
}

/**
 * Кандидат после расчёта полезности с подробной расшифровкой.
 */
export interface EvaluatedDecisionCandidate
    extends UtilityScoreBreakdown {
    id: string;
}

/**
 * Результат выбора действия.
 *
 * selected — лучший кандидат или null, если список пуст.
 * candidates — все кандидаты с оценками и расшифровками
 * в исходном порядке.
 */
export interface DecisionResult {
    selected: EvaluatedDecisionCandidate | null;
    candidates: EvaluatedDecisionCandidate[];
}
