import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Результат попытки вспомнить конкретную деталь в рамках извлечения
 * целого воспоминания.
 *
 * Статус описывает доступность содержания для NPC, а не его объективную
 * правильность. Даже уверенно воспроизведённая деталь может быть ошибочной.
 */
export type PersonalMemoryDetailRecallOutcome =
    | "recalled"
    | "partially_recalled"
    | "not_recalled";

/**
 * Неизменяемая запись того, как NPC воспроизвёл одну деталь при конкретном
 * извлечении воспоминания.
 *
 * recalledContent — субъективное содержание, которое персонаж смог
 * воспроизвести. Оно может быть неполным или искажённым относительно
 * исходной детали. Уверенность не является оценкой объективной точности.
 */
export interface PersonalMemoryDetailRecallRecord {
    id: string;
    recallRecordId: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    /** Снимок, от которого рассчитывалась актуальная сохранность. */
    retentionRecordId: string;
    /** Расчётная сохранность детали непосредственно в момент извлечения, 0..100. */
    retentionAtRecall: number;
    recalledAtMinute: number;
    outcome: PersonalMemoryDetailRecallOutcome;
    recalledContent?: string;
    /** Субъективная уверенность NPC в своём воспоминании, диапазон 0..100. */
    confidence: number;
}

export interface CreatePersonalMemoryDetailRecallRecordInput {
    id: string;
    outcome: PersonalMemoryDetailRecallOutcome;
    recalledContent?: string;
    /** Расчётная сохранность на момент извлечения, а не значение старого снимка. */
    retentionAtRecall: number;
    confidence: number;
}

const OUTCOMES: readonly PersonalMemoryDetailRecallOutcome[] = [
    "recalled",
    "partially_recalled",
    "not_recalled",
];

/**
 * Фиксирует результат воспроизведения одной детали в рамках уже созданной
 * записи извлечения воспоминания.
 *
 * Функция не определяет вероятность вспоминания, не генерирует и не исправляет
 * содержание и не оценивает объективную точность. Эти решения принадлежат
 * вызывающим механизмам.
 */
export function createPersonalMemoryDetailRecallRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    recall: PersonalMemoryRecallRecord,
    retention: PersonalMemoryDetailRetentionRecord,
    input: CreatePersonalMemoryDetailRecallRecordInput,
): PersonalMemoryDetailRecallRecord {
    if (
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0
    ) {
        throw new Error("Исходное воспоминание содержит некорректные данные.");
    }
    if (
        !detail ||
        typeof detail !== "object" ||
        typeof detail.id !== "string" ||
        !detail.id.trim() ||
        detail.memoryId !== memory.id ||
        detail.characterId !== memory.characterId ||
        !Number.isInteger(detail.formedAtMinute) ||
        detail.formedAtMinute < memory.formedAtMinute ||
        typeof detail.content !== "string" ||
        !detail.content.trim()
    ) {
        throw new Error("Деталь не принадлежит исходному воспоминанию или содержит некорректные данные.");
    }
    if (
        !recall ||
        typeof recall !== "object" ||
        typeof recall.id !== "string" ||
        !recall.id.trim() ||
        recall.memoryId !== memory.id ||
        recall.characterId !== memory.characterId ||
        !Number.isInteger(recall.recalledAtMinute) ||
        recall.recalledAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Запись извлечения не соответствует воспоминанию или содержит некорректные данные.");
    }
    if (
        !retention ||
        typeof retention !== "object" ||
        typeof retention.id !== "string" ||
        !retention.id.trim() ||
        retention.detailId !== detail.id ||
        retention.memoryId !== memory.id ||
        retention.characterId !== memory.characterId ||
        !Number.isFinite(retention.retention) ||
        retention.retention < 0 ||
        retention.retention > 100 ||
        !Number.isInteger(retention.recordedAtMinute) ||
        retention.recordedAtMinute < detail.formedAtMinute ||
        retention.recordedAtMinute > recall.recalledAtMinute
    ) {
        throw new Error("Снимок сохранности не соответствует детали или недоступен на момент извлечения.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные воспроизведения детали.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи воспроизведения детали должен быть непустой ID.");
    }
    if (!OUTCOMES.includes(input.outcome)) {
        throw new Error("Указан неизвестный результат воспроизведения детали.");
    }
    if (
        !Number.isFinite(input.retentionAtRecall) ||
        input.retentionAtRecall < 0 ||
        input.retentionAtRecall > 100
    ) {
        throw new Error("Сохранность детали на момент извлечения должна быть числом от 0 до 100.");
    }
    if (
        !Number.isFinite(input.confidence) ||
        input.confidence < 0 ||
        input.confidence > 100
    ) {
        throw new Error("Уверенность NPC должна быть числом от 0 до 100.");
    }

    const hasContent = input.recalledContent !== undefined;
    if (input.outcome === "not_recalled") {
        if (hasContent) {
            throw new Error("Для невспомненной детали нельзя указывать воспроизведённое содержание.");
        }
    } else if (
        !hasContent ||
        typeof input.recalledContent !== "string" ||
        !input.recalledContent.trim()
    ) {
        throw new Error("Для воспроизведённой детали требуется непустое содержание.");
    }

    return {
        id: input.id.trim(),
        recallRecordId: recall.id.trim(),
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        retentionRecordId: retention.id.trim(),
        retentionAtRecall: input.retentionAtRecall,
        recalledAtMinute: recall.recalledAtMinute,
        outcome: input.outcome,
        ...(input.recalledContent === undefined
            ? {}
            : { recalledContent: input.recalledContent.trim() }),
        confidence: input.confidence,
    };
}
