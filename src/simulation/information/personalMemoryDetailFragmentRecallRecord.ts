import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import type { PersonalMemoryDetailFragmentRecallSelection } from "./personalMemoryDetailFragmentRecallSelection";
import type { PersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/** Итог отдельной попытки извлечения смыслового фрагмента. */
export type PersonalMemoryDetailFragmentRecallOutcome =
    | "recalled"
    | "not_recalled";

/**
 * Неизменяемая фиксация результата отбора одного смыслового фрагмента.
 *
 * Запись фиксирует доступность фрагмента для последующего воспроизведения,
 * но не содержит исходного текста и не утверждает, что NPC вспомнил его
 * дословно или объективно правильно.
 */
export interface PersonalMemoryDetailFragmentRecallRecord {
    id: string;
    fragmentId: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    detailRecallRecordId: string;
    recallRecordId: string;
    retentionRecordId: string;
    /** Расчётная сохранность непосредственно в момент извлечения, 0..100. */
    retentionAtRecall: number;
    /** Вероятность, по которой была выполнена попытка, 0..100. */
    recallChance: number;
    recalledAtMinute: number;
    outcome: PersonalMemoryDetailFragmentRecallOutcome;
}

export interface CreatePersonalMemoryDetailFragmentRecallRecordInput {
    id: string;
}

/**
 * Фиксирует уже рассчитанный результат вероятностного отбора фрагмента.
 *
 * Функция не генерирует случайные значения, не пересчитывает вероятность,
 * не копирует исходное содержание фрагмента и не изменяет входные записи.
 */
export function createPersonalMemoryDetailFragmentRecallRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
    recall: PersonalMemoryRecallRecord,
    detailRecall: PersonalMemoryDetailRecallRecord,
    retention: PersonalMemoryDetailFragmentRetentionRecord,
    selection: PersonalMemoryDetailFragmentRecallSelection,
    input: CreatePersonalMemoryDetailFragmentRecallRecordInput,
): PersonalMemoryDetailFragmentRecallRecord {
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
        detail.formedAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Деталь не принадлежит исходному воспоминанию или содержит некорректные данные.");
    }
    if (
        !fragment ||
        typeof fragment !== "object" ||
        typeof fragment.id !== "string" ||
        !fragment.id.trim() ||
        fragment.detailId !== detail.id ||
        fragment.memoryId !== memory.id ||
        fragment.characterId !== memory.characterId ||
        !Number.isInteger(fragment.formedAtMinute) ||
        fragment.formedAtMinute !== detail.formedAtMinute
    ) {
        throw new Error("Смысловой фрагмент не принадлежит указанной детали и воспоминанию.");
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
        !detailRecall ||
        typeof detailRecall !== "object" ||
        typeof detailRecall.id !== "string" ||
        !detailRecall.id.trim() ||
        detailRecall.detailId !== detail.id ||
        detailRecall.memoryId !== memory.id ||
        detailRecall.characterId !== memory.characterId ||
        detailRecall.recallRecordId !== recall.id ||
        detailRecall.recalledAtMinute !== recall.recalledAtMinute ||
        !["recalled", "partially_recalled"].includes(detailRecall.outcome)
    ) {
        throw new Error("Родительская деталь не была воспроизведена или запись результата ей не соответствует.");
    }
    if (
        !retention ||
        typeof retention !== "object" ||
        typeof retention.id !== "string" ||
        !retention.id.trim() ||
        retention.fragmentId !== fragment.id ||
        retention.detailId !== detail.id ||
        retention.memoryId !== memory.id ||
        retention.characterId !== memory.characterId ||
        !Number.isFinite(retention.retention) ||
        retention.retention < 0 ||
        retention.retention > 100 ||
        !Number.isInteger(retention.recordedAtMinute) ||
        retention.recordedAtMinute < fragment.formedAtMinute ||
        retention.recordedAtMinute > recall.recalledAtMinute
    ) {
        throw new Error("Снимок сохранности не соответствует фрагменту или недоступен на момент извлечения.");
    }
    if (
        !selection ||
        typeof selection !== "object" ||
        selection.fragmentId !== fragment.id ||
        selection.detailRecallRecordId !== detailRecall.id ||
        selection.recallRecordId !== recall.id ||
        selection.retentionRecordId !== retention.id ||
        !Number.isFinite(selection.retentionAtRecall) ||
        selection.retentionAtRecall < 0 ||
        selection.retentionAtRecall > 100 ||
        !Number.isFinite(selection.recallChance) ||
        selection.recallChance < 0 ||
        selection.recallChance > 100 ||
        typeof selection.wasRecalled !== "boolean"
    ) {
        throw new Error("Результат вероятностного отбора не соответствует исходным записям или содержит некорректные данные.");
    }
    if (!input || typeof input !== "object" || typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи результата извлечения фрагмента должен быть непустой ID.");
    }

    return {
        id: input.id.trim(),
        fragmentId: fragment.id.trim(),
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        detailRecallRecordId: detailRecall.id.trim(),
        recallRecordId: recall.id.trim(),
        retentionRecordId: retention.id.trim(),
        retentionAtRecall: selection.retentionAtRecall,
        recallChance: selection.recallChance,
        recalledAtMinute: recall.recalledAtMinute,
        outcome: selection.wasRecalled ? "recalled" : "not_recalled",
    };
}
