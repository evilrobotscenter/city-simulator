import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Причина изменения доступности воспоминания.
 * Размер изменения задаёт вызывающая система: здесь нет универсальных сроков
 * забывания или фиксированной силы повторного вспоминания.
 */
export type PersonalMemoryAccessibilityChangeReason =
    | "forgetting"
    | "recall"
    | "reminder"
    | "consolidation"
    | "other";

/**
 * Неизменяемый снимок доступности личного воспоминания для его владельца.
 * Низкая доступность затрудняет извлечение, но не удаляет воспоминание
 * и не изменяет сохранённое содержание.
 */
export interface PersonalMemoryAccessibilityRecord {
    id: string;
    memoryId: string;
    characterId: string;
    /** 0 — практически недоступно, 100 — легко доступно. */
    accessibility: number;
    recordedAtMinute: number;
    changeReason: PersonalMemoryAccessibilityChangeReason;
    /** Фактически применённое изменение относительно предыдущей записи. */
    appliedChange: number;
    previousRecordId?: string;
}

export interface CreatePersonalMemoryAccessibilityRecordInput {
    id: string;
    accessibility: number;
    recordedAtMinute: number;
}

export interface RevisePersonalMemoryAccessibilityRecordInput {
    id: string;
    /** Положительное значение укрепляет доступность, отрицательное ослабляет. */
    accessibilityChange: number;
    recordedAtMinute: number;
    changeReason: PersonalMemoryAccessibilityChangeReason;
}

const CHANGE_REASONS: readonly PersonalMemoryAccessibilityChangeReason[] = [
    "forgetting",
    "recall",
    "reminder",
    "consolidation",
    "other",
];

function validateMemory(memory: PersonalMemoryRecord): void {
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
        throw new Error("Запись личного воспоминания содержит некорректные данные.");
    }
}

function validateId(id: string): string {
    if (typeof id !== "string" || !id.trim()) {
        throw new Error("ID записи доступности должен быть непустой строкой.");
    }
    return id.trim();
}

function validateMinute(minute: number, minimum: number): void {
    if (!Number.isInteger(minute) || minute < minimum) {
        throw new Error("Время записи доступности указано некорректно.");
    }
}

/** Создаёт начальный снимок доступности уже сформированного воспоминания. */
export function createPersonalMemoryAccessibilityRecord(
    memory: PersonalMemoryRecord,
    input: CreatePersonalMemoryAccessibilityRecordInput,
): PersonalMemoryAccessibilityRecord {
    validateMemory(memory);
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные доступности воспоминания.");
    }

    const id = validateId(input.id);
    validateMinute(input.recordedAtMinute, memory.formedAtMinute);

    if (
        !Number.isFinite(input.accessibility) ||
        input.accessibility < 0 ||
        input.accessibility > 100
    ) {
        throw new Error("Доступность воспоминания должна быть числом от 0 до 100.");
    }

    return {
        id,
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        accessibility: input.accessibility,
        recordedAtMinute: input.recordedAtMinute,
        changeReason: "other",
        appliedChange: 0,
    };
}

/**
 * Создаёт новый снимок после изменения доступности.
 * Значение ограничивается диапазоном 0..100. Предыдущая запись остаётся
 * неизменной. Изменение доступности не восстанавливает забытые детали.
 */
export function revisePersonalMemoryAccessibilityRecord(
    memory: PersonalMemoryRecord,
    previous: PersonalMemoryAccessibilityRecord,
    input: RevisePersonalMemoryAccessibilityRecordInput,
): PersonalMemoryAccessibilityRecord {
    validateMemory(memory);
    if (!previous || typeof previous !== "object") {
        throw new Error("Для пересмотра требуется предыдущая запись доступности.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные изменения доступности.");
    }

    const id = validateId(input.id);
    if (
        previous.memoryId !== memory.id.trim() ||
        previous.characterId !== memory.characterId.trim()
    ) {
        throw new Error("Изменение доступности должно относиться к тому же NPC и воспоминанию.");
    }
    if (
        typeof previous.id !== "string" ||
        !previous.id.trim() ||
        !Number.isFinite(previous.accessibility) ||
        previous.accessibility < 0 ||
        previous.accessibility > 100 ||
        !Number.isInteger(previous.recordedAtMinute) ||
        previous.recordedAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Предыдущая запись доступности содержит некорректные данные.");
    }
    if (id === previous.id.trim()) {
        throw new Error("Новая запись доступности должна иметь отдельный ID.");
    }
    validateMinute(input.recordedAtMinute, previous.recordedAtMinute);

    if (!Number.isFinite(input.accessibilityChange)) {
        throw new Error("Изменение доступности должно быть конечным числом.");
    }
    if (!CHANGE_REASONS.includes(input.changeReason)) {
        throw new Error("Указана неизвестная причина изменения доступности.");
    }

    const nextAccessibility = Math.max(
        0,
        Math.min(100, previous.accessibility + input.accessibilityChange),
    );

    return {
        id,
        memoryId: memory.id.trim(),
        characterId: memory.characterId.trim(),
        accessibility: nextAccessibility,
        recordedAtMinute: input.recordedAtMinute,
        changeReason: input.changeReason,
        appliedChange: nextAccessibility - previous.accessibility,
        previousRecordId: previous.id.trim(),
    };
}
