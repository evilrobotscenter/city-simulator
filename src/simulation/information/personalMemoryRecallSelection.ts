import type { PersonalMemoryRecallCandidate } from "./personalMemoryRecallCandidates";

/**
 * Настройки вероятности фактического извлечения.
 * Универсальное значение максимального шанса не задаётся: его выбирает конфигурация.
 */
export interface PersonalMemoryRecallSelectionSettings {
    /** Верхняя граница шанса извлечения при rankingScore = 100, диапазон 0..100. */
    maximumRecallChance: number;
}

/**
 * Результат попытки извлечения.
 * null означает, что воспоминание не всплыло в этот раз.
 */
export interface PersonalMemoryRecallSelection {
    candidate: PersonalMemoryRecallCandidate;
    recallChance: number;
}

export interface SelectPersonalMemoryRecallCandidateInput {
    candidates: readonly PersonalMemoryRecallCandidate[];
    settings: PersonalMemoryRecallSelectionSettings;
    /** Внешний случайный бросок для решения, произойдёт ли извлечение: 0 <= value < 100. */
    recallRoll: number;
    /** Отдельный внешний бросок для выбора среди кандидатов: 0 <= value < 100. */
    selectionRoll: number;
}

function validateRoll(value: number, label: string): void {
    if (!Number.isFinite(value) || value < 0 || value >= 100) {
        throw new Error(`${label} должен быть конечным числом в диапазоне от 0 включительно до 100 не включительно.`);
    }
}

/**
 * Сначала определяет, всплывёт ли какое-либо воспоминание.
 * Шанс зависит от лучшего кандидата и настраиваемого максимума.
 * Если извлечение произошло, конкретный кандидат выбирается взвешенно:
 * чем выше rankingScore, тем выше шанс выбора, но не гарантия.
 *
 * Случайные значения передаются вызывающей системой: функция остаётся чистой,
 * воспроизводимой в тестах и не зависит от глобального Math.random().
 * Не создаёт запись извлечения и не меняет кандидатов или историю памяти.
 */
export function selectPersonalMemoryRecallCandidate(
    input: SelectPersonalMemoryRecallCandidateInput,
): PersonalMemoryRecallSelection | null {
    if (!input || typeof input !== "object" || !Array.isArray(input.candidates)) {
        throw new Error("Переданы некорректные данные выбора воспоминания.");
    }
    if (!input.settings || typeof input.settings !== "object") {
        throw new Error("Не заданы настройки выбора воспоминания.");
    }

    const maximumRecallChance = input.settings.maximumRecallChance;
    if (
        !Number.isFinite(maximumRecallChance) ||
        maximumRecallChance < 0 ||
        maximumRecallChance > 100
    ) {
        throw new Error("Максимальный шанс извлечения должен быть числом от 0 до 100.");
    }
    validateRoll(input.recallRoll, "Бросок извлечения");
    validateRoll(input.selectionRoll, "Бросок выбора");

    if (input.candidates.length === 0 || maximumRecallChance === 0) return null;

    const seenMemoryIds = new Set<string>();
    let strongestScore = 0;
    let totalWeight = 0;

    for (const candidate of input.candidates) {
        if (
            !candidate ||
            typeof candidate !== "object" ||
            !candidate.memory ||
            !candidate.association ||
            !candidate.accessibilityRecord ||
            typeof candidate.memory.id !== "string" ||
            !candidate.memory.id.trim() ||
            typeof candidate.memory.characterId !== "string" ||
            !candidate.memory.characterId.trim() ||
            candidate.association.memoryId !== candidate.memory.id ||
            candidate.association.characterId !== candidate.memory.characterId ||
            candidate.accessibilityRecord.memoryId !== candidate.memory.id ||
            candidate.accessibilityRecord.characterId !== candidate.memory.characterId ||
            !Number.isFinite(candidate.rankingScore) ||
            candidate.rankingScore <= 0 ||
            candidate.rankingScore > 100
        ) {
            throw new Error("Список содержит некорректного кандидата на извлечение.");
        }
        const memoryId = candidate.memory.id.trim();
        if (seenMemoryIds.has(memoryId)) {
            throw new Error("Список кандидатов содержит повторяющееся воспоминание.");
        }
        seenMemoryIds.add(memoryId);
        strongestScore = Math.max(strongestScore, candidate.rankingScore);
        totalWeight += candidate.rankingScore;
    }

    const recallChance = (maximumRecallChance * strongestScore) / 100;
    if (input.recallRoll >= recallChance) return null;

    const targetWeight = (input.selectionRoll / 100) * totalWeight;
    let accumulatedWeight = 0;

    for (const candidate of input.candidates) {
        accumulatedWeight += candidate.rankingScore;
        if (targetWeight < accumulatedWeight) {
            return { candidate, recallChance };
        }
    }

    // Защита от погрешности floating point на верхней границе суммы.
    const lastCandidate = input.candidates[input.candidates.length - 1];
    return { candidate: lastCandidate, recallChance };
}
