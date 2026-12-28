import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Причина изменения сохранности отдельной детали.
 * Доступность всего воспоминания и сохранность его деталей не смешиваются.
 */
export type PersonalMemoryDetailRetentionChangeReason =
    | "forgetting"
    | "reminder"
    | "consolidation"
    | "other";

/**
 * Неизменяемый снимок того, насколько хорошо отдельная деталь удерживается
 * в памяти NPC. Низкая сохранность не удаляет исходную деталь.
 */
export interface PersonalMemoryDetailRetentionRecord {
    id: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    /** 0 — содержание практически утрачено, 100 — хорошо сохранено. */
    retention: number;
    recordedAtMinute: number;
    changeReason: PersonalMemoryDetailRetentionChangeReason;
    appliedChange: number;
    previousRecordId?: string;
}

export interface CreatePersonalMemoryDetailRetentionRecordInput {
    id: string;
    retention: number;
    recordedAtMinute: number;
}

export interface RevisePersonalMemoryDetailRetentionRecordInput {
    id: string;
    /** Положительное значение укрепляет сохранность, отрицательное ослабляет. */
    retentionChange: number;
    recordedAtMinute: number;
    changeReason: PersonalMemoryDetailRetentionChangeReason;
}

const CHANGE_REASONS: readonly PersonalMemoryDetailRetentionChangeReason[] = [
    "forgetting",
    "reminder",
    "consolidation",
    "other",
];

function validateDetail(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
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
        !detail ||
        typeof detail !== "object" ||
        typeof detail.id !== "string" ||
        !detail.id.trim() ||
        detail.memoryId !== memory.id ||
        detail.characterId !== memory.characterId ||
        !Number.isInteger(detail.formedAtMinute) ||
        detail.formedAtMinute < memory.formedAtMinute ||
        !Number.isFinite(detail.importance) ||
        detail.importance < 0 ||
        detail.importance > 100
    ) {
        throw new Error("Деталь и исходное воспоминание не согласованы или содержат некорректные данные.");
    }
}

function validateId(id: string): string {
    if (typeof id !== "string" || !id.trim()) {
        throw new Error("ID записи сохранности детали должен быть непустой строкой.");
    }
    return id.trim();
}

/** Создаёт начальный снимок сохранности отдельной детали. */
export function createPersonalMemoryDetailRetentionRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    input: CreatePersonalMemoryDetailRetentionRecordInput,
): PersonalMemoryDetailRetentionRecord {
    validateDetail(memory, detail);
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные сохранности детали.");
    }
    const id = validateId(input.id);

    if (
        !Number.isFinite(input.retention) ||
        input.retention < 0 ||
        input.retention > 100
    ) {
        throw new Error("Сохранность детали должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.recordedAtMinute) ||
        input.recordedAtMinute < detail.formedAtMinute
    ) {
        throw new Error("Сохранность детали нельзя зафиксировать раньше формирования детали.");
    }

    return {
        id,
        detailId: detail.id.trim(),
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        retention: input.retention,
        recordedAtMinute: input.recordedAtMinute,
        changeReason: "other",
        appliedChange: 0,
    };
}

/** Создаёт новый снимок сохранности, не изменяя предыдущую запись и деталь. */
export function revisePersonalMemoryDetailRetentionRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    previous: PersonalMemoryDetailRetentionRecord,
    input: RevisePersonalMemoryDetailRetentionRecordInput,
): PersonalMemoryDetailRetentionRecord {
    validateDetail(memory, detail);
    if (!previous || typeof previous !== "object") {
        throw new Error("Для изменения сохранности требуется предыдущая запись.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные изменения сохранности детали.");
    }

    const id = validateId(input.id);
    if (
        previous.detailId !== detail.id ||
        previous.memoryId !== memory.id ||
        previous.characterId !== memory.characterId ||
        typeof previous.id !== "string" ||
        !previous.id.trim() ||
        !Number.isFinite(previous.retention) ||
        previous.retention < 0 ||
        previous.retention > 100 ||
        !Number.isInteger(previous.recordedAtMinute) ||
        previous.recordedAtMinute < detail.formedAtMinute
    ) {
        throw new Error("Предыдущая запись сохранности не соответствует детали или содержит некорректные данные.");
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
        throw new Error("Указана неизвестная причина изменения сохранности детали.");
    }

    const nextRetention = Math.max(
        0,
        Math.min(100, previous.retention + input.retentionChange),
    );

    return {
        id,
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
