import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/**
 * Субъективное понимание NPC значения личного воспоминания.
 *
 * Интерпретация описывает выводы и смысл, которые персонаж придаёт
 * собственному воспоминанию. Она не устанавливает объективную истину.
 * Новая интерпретация может пересмотреть предыдущую, не изменяя её.
 */
export interface PersonalMemoryInterpretation {
    id: string;
    memoryId: string;
    characterId: string;
    /** Как персонаж сейчас понимает значение или причины события. */
    interpretation: string;
    interpretedAtMinute: number;
    /** ID предыдущей интерпретации того же воспоминания. */
    previousInterpretationId?: string;
    /** Причина изменения понимания, если она известна. */
    revisionReason?: string;
}

export interface CreatePersonalMemoryInterpretationInput {
    id: string;
    interpretation: string;
    interpretedAtMinute: number;
    revisionReason?: string;
}

/**
 * Создаёт первую или очередную интерпретацию личного воспоминания.
 * Исходная запись воспоминания и предыдущие интерпретации не изменяются.
 */
export function createPersonalMemoryInterpretation(
    memory: PersonalMemoryRecord,
    input: CreatePersonalMemoryInterpretationInput,
    previousInterpretation?: PersonalMemoryInterpretation,
): PersonalMemoryInterpretation {
    if (!memory || typeof memory !== "object") {
        throw new Error("Для интерпретации требуется личное воспоминание.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные интерпретации воспоминания.");
    }
    if (
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim() ||
        !Number.isInteger(memory.formedAtMinute) ||
        memory.formedAtMinute < 0
    ) {
        throw new Error("Запись личного воспоминания содержит некорректные данные.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У интерпретации должен быть непустой ID.");
    }
    if (
        typeof input.interpretation !== "string" ||
        !input.interpretation.trim()
    ) {
        throw new Error("Описание интерпретации не может быть пустым.");
    }
    if (
        !Number.isInteger(input.interpretedAtMinute) ||
        input.interpretedAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Интерпретация не может предшествовать формированию воспоминания.");
    }
    if (
        input.revisionReason !== undefined &&
        (typeof input.revisionReason !== "string" || !input.revisionReason.trim())
    ) {
        throw new Error("Причина пересмотра должна быть непустой строкой.");
    }

    const id = input.id.trim();
    const memoryId = memory.id.trim();
    const characterId = memory.characterId.trim();

    if (previousInterpretation !== undefined) {
        if (!previousInterpretation || typeof previousInterpretation !== "object") {
            throw new Error("Предыдущая интерпретация имеет некорректный формат.");
        }
        if (
            previousInterpretation.memoryId !== memoryId ||
            previousInterpretation.characterId !== characterId
        ) {
            throw new Error("Пересмотр должен относиться к тому же NPC и воспоминанию.");
        }
        if (
            typeof previousInterpretation.id !== "string" ||
            !previousInterpretation.id.trim() ||
            id === previousInterpretation.id.trim()
        ) {
            throw new Error("Новая интерпретация должна иметь отдельный ID.");
        }
        if (
            !Number.isInteger(previousInterpretation.interpretedAtMinute) ||
            previousInterpretation.interpretedAtMinute < memory.formedAtMinute ||
            input.interpretedAtMinute < previousInterpretation.interpretedAtMinute
        ) {
            throw new Error("Время пересмотра не может быть раньше предыдущей интерпретации.");
        }
    }

    return {
        id,
        memoryId,
        characterId,
        interpretation: input.interpretation.trim(),
        interpretedAtMinute: input.interpretedAtMinute,
        ...(previousInterpretation === undefined
            ? {}
            : { previousInterpretationId: previousInterpretation.id }),
        ...(input.revisionReason === undefined
            ? {}
            : { revisionReason: input.revisionReason.trim() }),
    };
}
