import {
    createMotivationConflictContextFactor,
    type MotivationConflictContextFactor,
} from "./motivationConflictContext";

/** Снимок одного изменения обстоятельств, вызванного игровым событием. */
export interface MotivationConflictContextEventHistoryRecord {
    id: string;
    eventId: string;
    characterId: string;
    eventType: string;
    eventDescription: string;
    ruleId: string;
    effect: "add" | "update" | "remove";
    factorId: string;
    previousFactor: MotivationConflictContextFactor | null;
    currentFactor: MotivationConflictContextFactor | null;
    occurredAtMinute: number;
}

/** Проверяет запись и создаёт независимую копию её снимков. */
export function createMotivationConflictContextEventHistoryRecord(
    input: MotivationConflictContextEventHistoryRecord,
): MotivationConflictContextEventHistoryRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Передана некорректная запись истории обстоятельств.");
    }

    const requiredStrings: Array<[string, unknown]> = [
        ["ID записи", input.id],
        ["ID игрового события", input.eventId],
        ["ID персонажа", input.characterId],
        ["Тип события", input.eventType],
        ["Описание события", input.eventDescription],
        ["ID правила", input.ruleId],
        ["ID фактора", input.factorId],
    ];

    for (const [label, value] of requiredStrings) {
        if (typeof value !== "string" || !value.trim()) {
            throw new Error(`${label} должен быть непустой строкой.`);
        }
    }

    if (
        typeof input.occurredAtMinute !== "number" ||
        !Number.isFinite(input.occurredAtMinute) ||
        input.occurredAtMinute < 0
    ) {
        throw new Error("Игровое время записи должно быть неотрицательным числом.");
    }

    if (
        input.effect !== "add" &&
        input.effect !== "update" &&
        input.effect !== "remove"
    ) {
        throw new Error("Указан неизвестный тип изменения обстоятельства.");
    }

    const previousFactor = input.previousFactor === null
        ? null
        : createMotivationConflictContextFactor(input.previousFactor);
    const currentFactor = input.currentFactor === null
        ? null
        : createMotivationConflictContextFactor(input.currentFactor);

    if (input.effect === "add" && (previousFactor !== null || currentFactor === null)) {
        throw new Error("Для добавления нужен только новый фактор.");
    }

    if (input.effect === "update" && (previousFactor === null || currentFactor === null)) {
        throw new Error("Для обновления нужны прежний и новый факторы.");
    }

    if (input.effect === "remove" && (previousFactor === null || currentFactor !== null)) {
        throw new Error("Для удаления нужен только прежний фактор.");
    }

    if (
        (previousFactor && previousFactor.id !== input.factorId.trim()) ||
        (currentFactor && currentFactor.id !== input.factorId.trim())
    ) {
        throw new Error("ID снимка фактора должен совпадать с ID фактора в записи.");
    }

    return {
        id: input.id.trim(),
        eventId: input.eventId.trim(),
        characterId: input.characterId.trim(),
        eventType: input.eventType.trim(),
        eventDescription: input.eventDescription.trim(),
        ruleId: input.ruleId.trim(),
        effect: input.effect,
        factorId: input.factorId.trim(),
        previousFactor,
        currentFactor,
        occurredAtMinute: input.occurredAtMinute,
    };
}
