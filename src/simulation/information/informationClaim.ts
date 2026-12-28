/**
 * Объективное утверждение о мире.
 *
 * Запись не означает, что какой-либо NPC знает это утверждение.
 * Индивидуальное получение и принятие информации моделируются отдельно.
 */
export type InformationTruthStatus = "undetermined" | "true" | "false";

export interface InformationClaim {
    id: string;
    /** Формулировка утверждения без привязки к мнению конкретного NPC. */
    statement: string;
    /** Объективная истинность, если она установлена симуляцией. */
    truthStatus: InformationTruthStatus;
    createdAtMinute: number;
    updatedAtMinute: number;
}

export interface CreateInformationClaimInput {
    id: string;
    statement: string;
    truthStatus?: InformationTruthStatus;
    createdAtMinute: number;
}

/** Создаёт проверенное утверждение, не регистрируя его в хранилище. */
export function createInformationClaim(
    input: CreateInformationClaimInput,
): InformationClaim {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные информационного утверждения.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У информационного утверждения должен быть непустой ID.");
    }
    if (typeof input.statement !== "string" || !input.statement.trim()) {
        throw new Error("Формулировка информационного утверждения не может быть пустой.");
    }
    if (
        input.truthStatus !== undefined &&
        !["undetermined", "true", "false"].includes(input.truthStatus)
    ) {
        throw new Error("Указан неизвестный статус истинности утверждения.");
    }
    if (!Number.isInteger(input.createdAtMinute) || input.createdAtMinute < 0) {
        throw new Error("Время создания утверждения должно быть целым числом не меньше нуля.");
    }

    return {
        id: input.id.trim(),
        statement: input.statement.trim(),
        truthStatus: input.truthStatus ?? "undetermined",
        createdAtMinute: input.createdAtMinute,
        updatedAtMinute: input.createdAtMinute,
    };
}
