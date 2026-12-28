/**
 * Неизменяемая версия информационного сообщения.
 *
 * Одно сообщение может быть доставлено многим получателям, но факт публикации
 * сам по себе не означает, что какой-либо NPC его прочитал или получил.
 * Изменение опубликованного сообщения создаёт новую версию с отдельным ID.
 */
export type InformationMessageAuthorType =
    | "character"
    | "organization"
    | "publication"
    | "system";

export interface InformationMessage {
    id: string;
    authorType: InformationMessageAuthorType;
    authorId: string;
    content: string;
    /** Структурированные утверждения, которые передаёт сообщение. */
    claimIds: ReadonlyArray<string>;
    createdAtMinute: number;
    /** Предыдущая версия того же сообщения; исходная версия не изменяется. */
    previousVersionId?: string;
}

export interface CreateInformationMessageInput {
    id: string;
    authorType: InformationMessageAuthorType;
    authorId: string;
    content: string;
    claimIds: readonly string[];
    createdAtMinute: number;
}

const AUTHOR_TYPES: readonly InformationMessageAuthorType[] = [
    "character",
    "organization",
    "publication",
    "system",
];

/**
 * Создаёт новую версию сообщения.
 * При редактировании передайте предыдущую версию — она останется неизменной.
 */
export function createInformationMessage(
    input: CreateInformationMessageInput,
    previousVersion?: InformationMessage,
): InformationMessage {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные информационного сообщения.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У сообщения должен быть непустой ID.");
    }
    if (!AUTHOR_TYPES.includes(input.authorType)) {
        throw new Error("Указан неизвестный тип автора сообщения.");
    }
    if (typeof input.authorId !== "string" || !input.authorId.trim()) {
        throw new Error("У сообщения должен быть ID автора.");
    }
    if (typeof input.content !== "string" || !input.content.trim()) {
        throw new Error("Содержимое сообщения не может быть пустым.");
    }
    if (!Array.isArray(input.claimIds) || input.claimIds.length === 0) {
        throw new Error("Сообщение должно содержать хотя бы одно информационное утверждение.");
    }

    const claimIds = input.claimIds.map((claimId) => {
        if (typeof claimId !== "string" || !claimId.trim()) {
            throw new Error("ID утверждения в сообщении не может быть пустым.");
        }
        return claimId.trim();
    });
    if (new Set(claimIds).size !== claimIds.length) {
        throw new Error("Список утверждений сообщения не должен содержать дубликаты.");
    }
    if (
        !Number.isInteger(input.createdAtMinute) ||
        input.createdAtMinute < 0
    ) {
        throw new Error("Время создания сообщения должно быть целым числом не меньше нуля.");
    }

    const id = input.id.trim();
    const authorId = input.authorId.trim();

    if (previousVersion !== undefined) {
        if (!previousVersion || typeof previousVersion !== "object") {
            throw new Error("Предыдущая версия сообщения имеет некорректный формат.");
        }
        if (
            previousVersion.authorType !== input.authorType ||
            previousVersion.authorId !== authorId
        ) {
            throw new Error("Новая версия должна сохранять автора исходного сообщения.");
        }
        if (
            typeof previousVersion.id !== "string" ||
            !previousVersion.id.trim() ||
            id === previousVersion.id.trim()
        ) {
            throw new Error("Новая версия сообщения должна иметь отдельный ID.");
        }
        if (
            !Number.isInteger(previousVersion.createdAtMinute) ||
            input.createdAtMinute < previousVersion.createdAtMinute
        ) {
            throw new Error("Время новой версии не может быть раньше предыдущей версии.");
        }
    }

    return {
        id,
        authorType: input.authorType,
        authorId,
        content: input.content.trim(),
        claimIds,
        createdAtMinute: input.createdAtMinute,
        ...(previousVersion === undefined
            ? {}
            : { previousVersionId: previousVersion.id }),
    };
}
