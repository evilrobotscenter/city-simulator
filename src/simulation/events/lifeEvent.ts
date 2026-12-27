import { LIFE_EVENT_CATALOG } from "./lifeEventCatalog";
import type { LifeEventType } from "./lifeEventCatalog";

/**
 * Источник возникновения события. Это описание происхождения записи,
 * а не механизм запуска или обработки события.
 */
export type LifeEventSource =
    | "simulation"
    | "player"
    | "script"
    | "system";

/** Допустимые простые значения дополнительных данных события. */
export type LifeEventDetailValue = string | number | boolean | null;

/**
 * Конкретное событие, произошедшее в игровом мире.
 *
 * occurredAtMinute использует ту же шкалу, что GameClockState.totalMinutes.
 * Участники и место задаются идентификаторами; проверка их существования
 * относится к будущему уровню интеграции с реестрами мира.
 */
export type LifeEventStatus = "active" | "retracted";

export interface LifeEventRetraction {
    reason: string;
    retractedAtMinute: number;
}

export interface LifeEvent {
    id: string;
    status: LifeEventStatus;
    retraction?: LifeEventRetraction;
    type: LifeEventType;
    occurredAtMinute: number;
    participantIds: ReadonlyArray<string>;
    locationId?: string;
    source: LifeEventSource;
    description: string;
    details: Readonly<Record<string, LifeEventDetailValue>>;
}

/** Входные данные для создания записи события. */
export interface LifeEventInput {
    id: string;
    type: LifeEventType;
    occurredAtMinute: number;
    participantIds: readonly string[];
    locationId?: string;
    source: LifeEventSource;
    description: string;
    details?: Readonly<Record<string, LifeEventDetailValue>>;
}

const LIFE_EVENT_SOURCES: readonly LifeEventSource[] = [
    "simulation",
    "player",
    "script",
    "system",
];

/**
 * Проверяет данные и создаёт независимую запись события.
 * Функция не регистрирует событие в хранилище и не меняет состояние мира.
 */
export function createLifeEvent(input: LifeEventInput): LifeEvent {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные жизненного события.");
    }

    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У жизненного события должен быть ID.");
    }

    if (
        typeof input.type !== "string" ||
        !Object.prototype.hasOwnProperty.call(
            // Импортируемый каталог проверяется через локальный список типов
            // на этапе компиляции; здесь дополнительно проверяем непустое значение.
            LIFE_EVENT_TYPE_IDS,
            input.type,
        )
    ) {
        throw new Error(`Неизвестный тип жизненного события: "${input.type}".`);
    }

    if (
        !Number.isInteger(input.occurredAtMinute) ||
        input.occurredAtMinute < 0
    ) {
        throw new Error("Время события должно быть целым числом не меньше нуля.");
    }

    if (!Array.isArray(input.participantIds) || input.participantIds.length === 0) {
        throw new Error("У жизненного события должен быть хотя бы один участник.");
    }

    const participantIds = input.participantIds.map((participantId) => {
        if (typeof participantId !== "string" || !participantId.trim()) {
            throw new Error("ID участника события не может быть пустым.");
        }

        return participantId.trim();
    });

    if (new Set(participantIds).size !== participantIds.length) {
        throw new Error("Список участников события не должен содержать дубликаты.");
    }

    if (
        input.locationId !== undefined &&
        (typeof input.locationId !== "string" || !input.locationId.trim())
    ) {
        throw new Error("ID места события должен быть непустой строкой.");
    }

    if (!LIFE_EVENT_SOURCES.includes(input.source)) {
        throw new Error("Указан неизвестный источник жизненного события.");
    }

    if (typeof input.description !== "string" || !input.description.trim()) {
        throw new Error("У жизненного события должно быть описание.");
    }

    const details = input.details ?? {};

    if (!details || typeof details !== "object" || Array.isArray(details)) {
        throw new Error("Дополнительные данные события должны быть объектом.");
    }

    const copiedDetails: Record<string, LifeEventDetailValue> = {};

    for (const [key, value] of Object.entries(details)) {
        if (!key.trim()) {
            throw new Error("Ключ дополнительного поля события не может быть пустым.");
        }

        if (
            value !== null &&
            typeof value !== "string" &&
            typeof value !== "number" &&
            typeof value !== "boolean"
        ) {
            throw new Error(`Недопустимое значение дополнительного поля "${key}".`);
        }

        if (typeof value === "number" && !Number.isFinite(value)) {
            throw new Error(`Числовое поле "${key}" должно быть конечным числом.`);
        }

        copiedDetails[key] = value;
    }

    return {
        id: input.id.trim(),
        status: "active",
        type: input.type,
        occurredAtMinute: input.occurredAtMinute,
        participantIds,
        ...(input.locationId === undefined
            ? {}
            : { locationId: input.locationId.trim() }),
        source: input.source,
        description: input.description.trim(),
        details: copiedDetails,
    };
}

/** Список ID берётся непосредственно из каталога, чтобы типы и runtime-валидация совпадали. */
const LIFE_EVENT_TYPE_IDS: Readonly<Record<string, true>> = Object.freeze(
    Object.fromEntries(
        Object.keys(LIFE_EVENT_CATALOG).map((id) => [id, true]),
    ) as Record<string, true>,
);
