import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailFragmentRecallRecord } from "./personalMemoryDetailFragmentRecallRecord";
import type { PersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Субъективная реконструкция успешно извлечённого смыслового фрагмента.
 *
 * Полнота описывает объём доступного NPC смысла, уверенность — доверие
 * персонажа к своему воспоминанию. Ни одно поле не оценивает объективную
 * правильность реконструкции.
 */
export interface PersonalMemoryDetailFragmentReconstructionRecord {
    id: string;
    fragmentRecallRecordId: string;
    fragmentId: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    detailRecallRecordId: string;
    recallRecordId: string;
    /** Содержание, субъективно воспроизведённое NPC; не копия исходного фрагмента. */
    reconstructedContent: string;
    /** Доля смыслового содержания, доступная NPC, диапазон 0..100; строго больше нуля. */
    reconstructionCompleteness: number;
    /** Субъективная уверенность NPC, диапазон 0..100. */
    confidence: number;
    reconstructedAtMinute: number;
}

export interface CreatePersonalMemoryDetailFragmentReconstructionRecordInput {
    id: string;
    reconstructedContent: string;
    reconstructionCompleteness: number;
    confidence: number;
}

/**
 * Фиксирует субъективное воспроизведение уже извлечённого фрагмента.
 *
 * Исходное fragment.content намеренно не читается: функция только проверяет
 * принадлежность сущностей. Она не генерирует, не сверяет и не исправляет
 * текст реконструкции.
 */
export function createPersonalMemoryDetailFragmentReconstructionRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
    recall: PersonalMemoryRecallRecord,
    detailRecall: PersonalMemoryDetailRecallRecord,
    fragmentRecall: PersonalMemoryDetailFragmentRecallRecord,
    input: CreatePersonalMemoryDetailFragmentReconstructionRecordInput,
): PersonalMemoryDetailFragmentReconstructionRecord {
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
        throw new Error("Фрагмент не принадлежит указанной детали и воспоминанию.");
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
        throw new Error("Запись извлечения не соответствует воспоминанию.");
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
    if (
        !fragmentRecall ||
        typeof fragmentRecall !== "object" ||
        !fragmentRecall.id?.trim?.() ||
        fragmentRecall.fragmentId !== fragment.id ||
        fragmentRecall.detailId !== detail.id ||
        fragmentRecall.memoryId !== memory.id ||
        fragmentRecall.characterId !== memory.characterId ||
        fragmentRecall.detailRecallRecordId !== detailRecall.id ||
        fragmentRecall.recallRecordId !== recall.id ||
        !Number.isFinite(fragmentRecall.retentionAtRecall) ||
        fragmentRecall.retentionAtRecall < 0 ||
        fragmentRecall.retentionAtRecall > 100 ||
        !Number.isFinite(fragmentRecall.recallChance) ||
        fragmentRecall.recallChance < 0 ||
        fragmentRecall.recallChance > 100 ||
        fragmentRecall.recalledAtMinute !== recall.recalledAtMinute ||
        fragmentRecall.outcome !== "recalled"
    ) {
        throw new Error("Фрагмент не был успешно извлечён или запись извлечения ему не соответствует.");
    }
    if (
        !input ||
        typeof input !== "object" ||
        typeof input.id !== "string" ||
        !input.id.trim()
    ) {
        throw new Error("У реконструкции должен быть непустой ID.");
    }
    if (typeof input.reconstructedContent !== "string" || !input.reconstructedContent.trim()) {
        throw new Error("Субъективное содержание реконструкции не может быть пустым.");
    }
    if (
        !Number.isFinite(input.reconstructionCompleteness) ||
        input.reconstructionCompleteness <= 0 ||
        input.reconstructionCompleteness > 100
    ) {
        throw new Error("Полнота реконструкции должна быть больше 0 и не выше 100.");
    }
    if (
        !Number.isFinite(input.confidence) ||
        input.confidence < 0 ||
        input.confidence > 100
    ) {
        throw new Error("Уверенность NPC должна быть числом от 0 до 100.");
    }

    return {
        id: input.id.trim(),
        fragmentRecallRecordId: fragmentRecall.id.trim(),
        fragmentId: fragment.id.trim(),
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        detailRecallRecordId: detailRecall.id.trim(),
        recallRecordId: recall.id.trim(),
        reconstructedContent: input.reconstructedContent.trim(),
        reconstructionCompleteness: input.reconstructionCompleteness,
        confidence: input.confidence,
        reconstructedAtMinute: recall.recalledAtMinute,
    };
}
