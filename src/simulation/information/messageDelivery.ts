/**
 * Факт доставки конкретной версии сообщения конкретному NPC.
 *
 * Для массовой публикации создаётся отдельная запись на каждого получателя.
 * Доставка не означает, что персонаж прочитал, понял или принял сообщение.
 * Повторная доставка может быть зарегистрирована отдельной записью.
 */
export type MessageDeliveryChannel =
    | "direct_message"
    | "group_message"
    | "email"
    | "text_message"
    | "phone_call"
    | "public_feed"
    | "in_person";

export interface MessageDelivery {
    id: string;
    messageId: string;
    recipientCharacterId: string;
    channel: MessageDeliveryChannel;
    deliveredAtMinute: number;
}

export interface CreateMessageDeliveryInput {
    id: string;
    messageId: string;
    recipientCharacterId: string;
    channel: MessageDeliveryChannel;
    deliveredAtMinute: number;
}

const DELIVERY_CHANNELS: readonly MessageDeliveryChannel[] = [
    "direct_message",
    "group_message",
    "email",
    "text_message",
    "phone_call",
    "public_feed",
    "in_person",
];

/**
 * Создаёт запись об успешной доставке.
 * Проверка существования сообщения и получателя выполняется уровнем хранилища.
 */
export function createMessageDelivery(
    input: CreateMessageDeliveryInput,
    messageCreatedAtMinute?: number,
): MessageDelivery {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные доставки сообщения.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У доставки должен быть непустой ID.");
    }
    if (typeof input.messageId !== "string" || !input.messageId.trim()) {
        throw new Error("У доставки должен быть ID сообщения.");
    }
    if (
        typeof input.recipientCharacterId !== "string" ||
        !input.recipientCharacterId.trim()
    ) {
        throw new Error("У доставки должен быть ID получателя.");
    }
    if (!DELIVERY_CHANNELS.includes(input.channel)) {
        throw new Error("Указан неизвестный канал доставки сообщения.");
    }
    if (
        !Number.isInteger(input.deliveredAtMinute) ||
        input.deliveredAtMinute < 0
    ) {
        throw new Error("Время доставки должно быть целым числом не меньше нуля.");
    }
    if (
        messageCreatedAtMinute !== undefined &&
        (
            !Number.isInteger(messageCreatedAtMinute) ||
            messageCreatedAtMinute < 0 ||
            input.deliveredAtMinute < messageCreatedAtMinute
        )
    ) {
        throw new Error("Сообщение не может быть доставлено раньше своего создания.");
    }

    return {
        id: input.id.trim(),
        messageId: input.messageId.trim(),
        recipientCharacterId: input.recipientCharacterId.trim(),
        channel: input.channel,
        deliveredAtMinute: input.deliveredAtMinute,
    };
}
