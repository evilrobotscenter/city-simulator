import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Причина изменения сохранности отдельного смыслового фрагмента.
 * Сохранность фрагмента не смешивается с сохранностью всей детали.
 */
export type PersonalMemoryDetailFragmentRetentionChangeReason =
    | "forgetting"
    | "reminder"
    | "consolidation"
    | "other";

/** Неизменяемый снимок сохранности одного смыслового фрагмента. */
export interface PersonalMemoryDetailFragmentRetentionRecord {
    id: string;
    fragmentId: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    /** 0 — содержание практически утрачено, 100 — хорошо сохранено. */
    retention: number;
    recordedAtMinute: number;
    changeReason: PersonalMemoryDetailFragmentRetentionChangeReason;
    appliedChange: number;
    previousRecordId?: string;
}

export interface CreatePersonalMemoryDetailFragmentRetentionRecordInput {
    id: string;
    retention: number;
    recordedAtMinute: number;
}

export interface RevisePersonalMemoryDetailFragmentRetentionRecordInput {
    id: string;
    /** Положительное значение укрепляет сохранность, отрицательное ослабляет. */
    retentionChange: number;
    recordedAtMinute: number;
    changeReason: PersonalMemoryDetailFragmentRetentionChangeReason;
}

const CHANGE_REASONS: readonly PersonalMemoryDetailFragmentRetentionChangeReason[] = [
    "forgetting",
    "reminder",
    "consolidation",
    "other",
];

function validateFragment(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
): void {
    if (
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0 ||
        !Number.isFinite(memory.emotionalIntensity) ||
        memory.emotionalIntensity < 0 ||
        memory.emotionalIntensity > 100 ||
        !detail ||
        typeof detail !== "object" ||
        typeof detail.id !== "string" ||
        !detail.id.trim() ||
        detail.memoryId !== memory.id ||
        detail.characterId !== memory.characterId ||
        !Number.isInteger(detail.formedAtMinute) ||
        detail.formedAtMinute < memory.formedAtMinute ||
        !fragment ||
        typeof fragment !== "object" ||
        typeof fragment.id !== "string" ||
        !fragment.id.trim() ||
        fragment.detailId !== detail.id ||
        fragment.memoryId !== memory.id ||
        fragment.characterId !== memory.characterId ||
        !Number.isInteger(fragment.formedAtMinute) ||
        fragment.formedAtMinute !== detail.formedAtMinute ||
        !Number.isFinite(fragment.importance) ||
        fragment.importance < 0 ||
        fragment.importance > 100
    ) {
        throw new Error("Фрагмент, деталь и исходное воспоминание не согласованы или содержат некорректные данные.");
    }
}

function validateId(id: string): string {
    if (typeof id !== "string" || !id.trim()) {
        throw new Error("ID записи сохранности фрагмента должен быть непустой строкой.");
    }
    return id.trim();
}

/** Создаёт начальный снимок сохранности отдельного фрагмента. */
export function createPersonalMemoryDetailFragmentRetentionRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
    input: CreatePersonalMemoryDetailFragmentRetentionRecordInput,
): PersonalMemoryDetailFragmentRetentionRecord {
    validateFragment(memory, detail, fragment);
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные сохранности фрагмента.");
    }
    const id = validateId(input.id);

    if (
        !Number.isFinite(input.retention) ||
        input.retention < 0 ||
        input.retention > 100
    ) {
        throw new Error("Сохранность фрагмента должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.recordedAtMinute) ||
        input.recordedAtMinute < fragment.formedAtMinute
    ) {
        throw new Error("Сохранность фрагмента нельзя зафиксировать раньше его формирования.");
    }

    return {
        id,
        fragmentId: fragment.id.trim(),
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        retention: input.retention,
        recordedAtMinute: input.recordedAtMinute,
        changeReason: "other",
        appliedChange: 0,
    };
}

/** Создаёт новый снимок сохранности, не изменяя предыдущую запись и фрагмент. */
export function revisePersonalMemoryDetailFragmentRetentionRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
    previous: PersonalMemoryDetailFragmentRetentionRecord,
    input: RevisePersonalMemoryDetailFragmentRetentionRecordInput,
): PersonalMemoryDetailFragmentRetentionRecord {
    validateFragment(memory, detail, fragment);
    if (!previous || typeof previous !== "object") {
        throw new Error("Для изменения сохранности требуется предыдущая запись.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные изменения сохранности фрагмента.");
    }

    const id = validateId(input.id);
    if (
        previous.fragmentId !== fragment.id ||
        previous.detailId !== detail.id ||
        previous.memoryId !== memory.id ||
        previous.characterId !== memory.characterId ||
        typeof previous.id !== "string" ||
        !previous.id.trim() ||
        !Number.isFinite(previous.retention) ||
        previous.retention < 0 ||
        previous.retention > 100 ||
        !Number.isInteger(previous.recordedAtMinute) ||
        previous.recordedAtMinute < fragment.formedAtMinute
    ) {
        throw new Error("Предыдущая запись сохранности не соответствует фрагменту или содержит некорректные данные.");
    }
    if (id === previous.id.trim()) {
        throw new Error("Новая запись сохранности должна иметь отдельный ID.");
    }
    if (
        !Number.isInteger(input.recordedAtMinute) ||
        input.recordedAtMinute < previous.recordedAtMinute
    ) {
        throw new Error("Время новой записи не может быть раньше предыдущей записи.");
    }
    if (!Number.isFinite(input.retentionChange)) {
        throw new Error("Изменение сохранности должно быть конечным числом.");
    }
    if (!CHANGE_REASONS.includes(input.changeReason)) {
        throw new Error("Указана неизвестная причина изменения сохранности фрагмента.");
    }

    const nextRetention = Math.max(
        0,
        Math.min(100, previous.retention + input.retentionChange),
    );

    return {
        id,
        fragmentId: fragment.id.trim(),
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        retention: nextRetention,
        recordedAtMinute: input.recordedAtMinute,
        changeReason: input.changeReason,
        appliedChange: nextRetention - previous.retention,
        previousRecordId: previous.id.trim(),
    };
}
