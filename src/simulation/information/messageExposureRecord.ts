import { InformationMessage } from "./informationMessage";
import { MessageDelivery } from "./messageDelivery";

/**
 * Факт того, что конкретный NPC фактически ознакомился с содержимым сообщения.
 *
 * Это ещё не означает полного понимания, запоминания или согласия с ним.
 * Повторное ознакомление создаёт отдельную запись.
 */
export type MessageExposureType = "read" | "heard" | "viewed";

export interface MessageExposureRecord {
    id: string;
    deliveryId: string;
    messageId: string;
    characterId: string;
    exposureType: MessageExposureType;
    exposedAtMinute: number;
}

export interface CreateMessageExposureRecordInput {
    id: string;
    exposureType: MessageExposureType;
    exposedAtMinute: number;
}

const EXPOSURE_TYPES: readonly MessageExposureType[] = [
    "read",
    "heard",
    "viewed",
];

/**
 * Регистрирует ознакомление с сообщением по уже существующей доставке.
 * Связанные сущности передаются явно; их наличие и соответствие проверяются здесь.
 */
export function createMessageExposureRecord(
    input: CreateMessageExposureRecordInput,
    delivery: MessageDelivery,
    message: InformationMessage,
): MessageExposureRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные ознакомления с сообщением.");
    }
    if (!delivery || typeof delivery !== "object") {
        throw new Error("Для ознакомления необходима запись доставки.");
    }
    if (!message || typeof message !== "object") {
        throw new Error("Для ознакомления необходимо исходное сообщение.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи ознакомления должен быть непустой ID.");
    }
    if (!EXPOSURE_TYPES.includes(input.exposureType)) {
        throw new Error("Указан неизвестный тип ознакомления с сообщением.");
    }
    if (
        !Number.isInteger(input.exposedAtMinute) ||
        input.exposedAtMinute < 0
    ) {
        throw new Error("Время ознакомления должно быть целым числом не меньше нуля.");
    }
    if (
        typeof delivery.id !== "string" ||
        !delivery.id.trim() ||
        typeof delivery.messageId !== "string" ||
        !delivery.messageId.trim() ||
        typeof delivery.recipientCharacterId !== "string" ||
        !delivery.recipientCharacterId.trim() ||
        !Number.isInteger(delivery.deliveredAtMinute) ||
        delivery.deliveredAtMinute < 0
    ) {
        throw new Error("Запись доставки имеет некорректный формат.");
    }
    if (
        typeof message.id !== "string" ||
        !message.id.trim() ||
        !Number.isInteger(message.createdAtMinute) ||
        message.createdAtMinute < 0
    ) {
        throw new Error("Сообщение имеет некорректный формат.");
    }
    if (delivery.messageId !== message.id) {
        throw new Error("Доставка должна относиться к указанной версии сообщения.");
    }
    if (delivery.deliveredAtMinute < message.createdAtMinute) {
        throw new Error("Доставка не может предшествовать созданию сообщения.");
    }
    if (input.exposedAtMinute < delivery.deliveredAtMinute) {
        throw new Error("Ознакомление не может произойти раньше доставки.");
    }

    const channelSupportsExposure: Record<MessageExposureType, readonly string[]> = {
        read: ["direct_message", "group_message", "email", "text_message", "public_feed"],
        heard: ["phone_call", "in_person"],
        viewed: ["public_feed"],
    };
    if (!channelSupportsExposure[input.exposureType].includes(delivery.channel)) {
        throw new Error("Тип ознакомления не соответствует каналу доставки.");
    }

    return {
        id: input.id.trim(),
        deliveryId: delivery.id,
        messageId: message.id,
        characterId: delivery.recipientCharacterId,
        exposureType: input.exposureType,
        exposedAtMinute: input.exposedAtMinute,
    };
}
