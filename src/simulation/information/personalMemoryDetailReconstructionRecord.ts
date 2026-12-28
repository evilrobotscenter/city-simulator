import type { PersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";
import type { PersonalMemoryDetailFragmentRecallRecord } from "./personalMemoryDetailFragmentRecallRecord";
import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Один упорядоченный элемент реконструкции детали.
 *
 * Отсутствующий фрагмент остаётся явным пропуском: система не заполняет его
 * исходным текстом, догадкой или соседним фрагментом.
 */
export type PersonalMemoryDetailReconstructionSegment =
    | {
        status: "reconstructed";
        fragmentId: string;
        fragmentType: PersonalMemoryDetailFragmentRecord["fragmentType"];
        orderIndex: number;
        reconstructionId: string;
        content: string;
        reconstructionCompleteness: number;
        confidence: number;
    }
    | {
        status: "missing";
        fragmentId: string;
        fragmentType: PersonalMemoryDetailFragmentRecord["fragmentType"];
        orderIndex: number;
        reason: "not_recalled";
    };

/**
 * Собранное представление одной детали в рамках конкретного извлечения.
 *
 * Это структурированная последовательность, а не склеенная строка: так
 * пропуски остаются видимыми, а система не придумывает связующий текст.
 */
export interface PersonalMemoryDetailReconstructionRecord {
    id: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    detailRecallRecordId: string;
    recallRecordId: string;
    reconstructedAtMinute: number;
    segments: PersonalMemoryDetailReconstructionSegment[];
    totalFragmentCount: number;
    reconstructedFragmentCount: number;
    missingFragmentCount: number;
    /** Доля восстановленных фрагментов по количеству, а не смысловая полнота детали. */
    fragmentCoveragePercent: number;
}

export interface CreatePersonalMemoryDetailReconstructionRecordInput {
    id: string;
}

/**
 * Собирает результат воспроизведения всех фрагментов одной детали.
 *
 * Вызывающая система должна передать полный набор фрагментов этой детали и
 * ровно один результат попытки для каждого из них в рамках одного извлечения.
 * Функция использует только реконструированное содержание; исходный
 * fragment.content не читается и не используется для заполнения пропусков.
 */
export function createPersonalMemoryDetailReconstructionRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    recall: PersonalMemoryRecallRecord,
    detailRecall: PersonalMemoryDetailRecallRecord,
    fragments: readonly PersonalMemoryDetailFragmentRecord[],
    fragmentRecalls: readonly PersonalMemoryDetailFragmentRecallRecord[],
    reconstructions: readonly PersonalMemoryDetailFragmentReconstructionRecord[],
    input: CreatePersonalMemoryDetailReconstructionRecordInput,
): PersonalMemoryDetailReconstructionRecord {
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
        throw new Error("Родительская деталь не была воспроизведена или запись ей не соответствует.");
    }
    if (!Array.isArray(fragments) || fragments.length === 0) {
        throw new Error("Для сборки требуется полный непустой набор фрагментов детали.");
    }
    if (!Array.isArray(fragmentRecalls) || fragmentRecalls.length !== fragments.length) {
        throw new Error("Для каждого фрагмента требуется ровно одна запись попытки извлечения.");
    }
    if (!Array.isArray(reconstructions)) {
        throw new Error("Передан некорректный список реконструкций фрагментов.");
    }
    if (!input || typeof input !== "object" || typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У собранной реконструкции должен быть непустой ID.");
    }

    const fragmentsById = new Map<string, PersonalMemoryDetailFragmentRecord>();
    const orderIndexes = new Set<number>();

    for (const fragment of fragments) {
        if (
            !fragment ||
            typeof fragment !== "object" ||
            typeof fragment.id !== "string" ||
            !fragment.id.trim() ||
            fragment.detailId !== detail.id ||
            fragment.memoryId !== memory.id ||
            fragment.characterId !== memory.characterId ||
            !Number.isInteger(fragment.formedAtMinute) ||
            fragment.formedAtMinute !== detail.formedAtMinute ||
            !Number.isInteger(fragment.orderIndex) ||
            fragment.orderIndex < 0
        ) {
            throw new Error("Набор содержит фрагмент, не принадлежащий указанной детали.");
        }
        if (fragmentsById.has(fragment.id)) {
            throw new Error("В наборе обнаружен повторяющийся ID фрагмента.");
        }
        if (orderIndexes.has(fragment.orderIndex)) {
            throw new Error("Позиции фрагментов внутри детали должны быть уникальными.");
        }
        fragmentsById.set(fragment.id, fragment);
        orderIndexes.add(fragment.orderIndex);
    }

    const recallsByFragmentId = new Map<string, PersonalMemoryDetailFragmentRecallRecord>();
    const fragmentRecallIds = new Set<string>();
    for (const fragmentRecall of fragmentRecalls) {
        if (
            !fragmentRecall ||
            typeof fragmentRecall !== "object" ||
            typeof fragmentRecall.id !== "string" ||
            !fragmentRecall.id.trim() ||
            fragmentRecall.detailId !== detail.id ||
            fragmentRecall.memoryId !== memory.id ||
            fragmentRecall.characterId !== memory.characterId ||
            fragmentRecall.detailRecallRecordId !== detailRecall.id ||
            fragmentRecall.recallRecordId !== recall.id ||
            fragmentRecall.recalledAtMinute !== recall.recalledAtMinute ||
            !Number.isFinite(fragmentRecall.retentionAtRecall) ||
            fragmentRecall.retentionAtRecall < 0 ||
            fragmentRecall.retentionAtRecall > 100 ||
            !Number.isFinite(fragmentRecall.recallChance) ||
            fragmentRecall.recallChance < 0 ||
            fragmentRecall.recallChance > 100 ||
            !["recalled", "not_recalled"].includes(fragmentRecall.outcome)
        ) {
            throw new Error("Результат попытки извлечения не соответствует текущей детали.");
        }
        if (fragmentRecallIds.has(fragmentRecall.id)) {
            throw new Error("ID результатов извлечения фрагментов должны быть уникальными.");
        }
        fragmentRecallIds.add(fragmentRecall.id);
        if (!fragmentsById.has(fragmentRecall.fragmentId)) {
            throw new Error("Результат извлечения ссылается на отсутствующий фрагмент.");
        }
        if (recallsByFragmentId.has(fragmentRecall.fragmentId)) {
            throw new Error("Для одного фрагмента передано несколько результатов извлечения.");
        }
        recallsByFragmentId.set(fragmentRecall.fragmentId, fragmentRecall);
    }
    if (recallsByFragmentId.size !== fragmentsById.size) {
        throw new Error("Не для всех фрагментов переданы результаты попытки извлечения.");
    }

    const reconstructionsByRecallId = new Map<string, PersonalMemoryDetailFragmentReconstructionRecord>();
    const reconstructionIds = new Set<string>();
    for (const reconstruction of reconstructions) {
        if (
            !reconstruction ||
            typeof reconstruction !== "object" ||
            typeof reconstruction.id !== "string" ||
            !reconstruction.id.trim() ||
            typeof reconstruction.reconstructedContent !== "string" ||
            !reconstruction.reconstructedContent.trim() ||
            !Number.isFinite(reconstruction.reconstructionCompleteness) ||
            reconstruction.reconstructionCompleteness <= 0 ||
            reconstruction.reconstructionCompleteness > 100 ||
            !Number.isFinite(reconstruction.confidence) ||
            reconstruction.confidence < 0 ||
            reconstruction.confidence > 100 ||
            reconstruction.detailId !== detail.id ||
            reconstruction.memoryId !== memory.id ||
            reconstruction.characterId !== memory.characterId ||
            reconstruction.detailRecallRecordId !== detailRecall.id ||
            reconstruction.recallRecordId !== recall.id ||
            reconstruction.reconstructedAtMinute !== recall.recalledAtMinute
        ) {
            throw new Error("Реконструкция фрагмента не соответствует текущей детали.");
        }
        if (reconstructionIds.has(reconstruction.id)) {
            throw new Error("ID реконструкций фрагментов должны быть уникальными в рамках сборки.");
        }
        reconstructionIds.add(reconstruction.id);
        const fragmentRecall = fragmentRecalls.find(
            (candidate) => candidate.id === reconstruction.fragmentRecallRecordId,
        );
        if (
            !fragmentRecall ||
            fragmentRecall.outcome !== "recalled" ||
            fragmentRecall.fragmentId !== reconstruction.fragmentId ||
            !fragmentsById.has(reconstruction.fragmentId)
        ) {
            throw new Error("Реконструкция не связана с успешно извлечённым фрагментом.");
        }
        if (reconstructionsByRecallId.has(reconstruction.fragmentRecallRecordId)) {
            throw new Error("Для одной попытки извлечения передано несколько реконструкций.");
        }
        reconstructionsByRecallId.set(reconstruction.fragmentRecallRecordId, reconstruction);
    }

    const segments: PersonalMemoryDetailReconstructionSegment[] = fragments
        .slice()
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((fragment) => {
            const fragmentRecall = recallsByFragmentId.get(fragment.id);
            if (!fragmentRecall) {
                throw new Error("Для фрагмента отсутствует результат попытки извлечения.");
            }
            const reconstruction = reconstructionsByRecallId.get(fragmentRecall.id);
            if (fragmentRecall.outcome === "not_recalled") {
                if (reconstruction) {
                    throw new Error("Невспомненный фрагмент не может иметь реконструкцию.");
                }
                return {
                    status: "missing",
                    fragmentId: fragment.id,
                    fragmentType: fragment.fragmentType,
                    orderIndex: fragment.orderIndex,
                    reason: "not_recalled",
                };
            }
            if (!reconstruction) {
                throw new Error("Для успешно извлечённого фрагмента требуется субъективная реконструкция.");
            }
            return {
                status: "reconstructed",
                fragmentId: fragment.id,
                fragmentType: fragment.fragmentType,
                orderIndex: fragment.orderIndex,
                reconstructionId: reconstruction.id,
                content: reconstruction.reconstructedContent,
                reconstructionCompleteness: reconstruction.reconstructionCompleteness,
                confidence: reconstruction.confidence,
            };
        });

    const reconstructedFragmentCount = segments.filter(
        (segment) => segment.status === "reconstructed",
    ).length;
    const totalFragmentCount = segments.length;
    const missingFragmentCount = totalFragmentCount - reconstructedFragmentCount;

    return {
        id: input.id.trim(),
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        detailRecallRecordId: detailRecall.id.trim(),
        recallRecordId: recall.id.trim(),
        reconstructedAtMinute: recall.recalledAtMinute,
        segments,
        totalFragmentCount,
        reconstructedFragmentCount,
        missingFragmentCount,
        fragmentCoveragePercent: (reconstructedFragmentCount / totalFragmentCount) * 100,
    };
}
