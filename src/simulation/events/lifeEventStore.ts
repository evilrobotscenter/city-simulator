import {
    createLifeEvent,
    type LifeEvent,
    type LifeEventInput,
} from "./lifeEvent";
import type { LifeEventType } from "./lifeEventCatalog";

/**
 * Единое хранилище жизненных событий мира.
 *
 * Событие хранится один раз независимо от количества участников.
 * Истории отдельных персонажей формируются запросами по participantIds.
 */
const eventsById = new Map<string, LifeEvent>();

function validateId(value: string, label: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${label} должен быть непустой строкой.`);
    }

    return value.trim();
}

function copyLifeEvent(event: LifeEvent): LifeEvent {
    return {
        ...event,
        ...(event.retraction ? { retraction: { ...event.retraction } } : {}),
        participantIds: [...event.participantIds],
        details: { ...event.details },
    };
}

function sortChronologically(
    events: Iterable<LifeEvent>,
): LifeEvent[] {
    // Сортировка стабильна: при одинаковом времени сохраняется порядок Map.
    return [...events].sort(
        (a, b) => a.occurredAtMinute - b.occurredAtMinute,
    );
}

/** Добавляет событие в общее хранилище. Повторный ID запрещён. */
export function addLifeEvent(input: LifeEventInput): void {
    const event = createLifeEvent(input);

    if (eventsById.has(event.id)) {
        throw new Error(`Жизненное событие с ID "${event.id}" уже существует.`);
    }

    eventsById.set(event.id, event);
}

/** Возвращает событие по ID или undefined, если оно не найдено. */
export function getLifeEventById(
    eventId: string,
): Readonly<LifeEvent> | undefined {
    const id = validateId(eventId, "ID события");
    const event = eventsById.get(id);

    return event ? copyLifeEvent(event) : undefined;
}

/** Возвращает все события мира в хронологическом порядке. */
export function getAllLifeEvents(): ReadonlyArray<Readonly<LifeEvent>> {
    return sortChronologically(eventsById.values()).map(copyLifeEvent);
}

/** Возвращает события, в которых участвовал указанный персонаж. */
export function getLifeEventsByParticipant(
    participantId: string,
): ReadonlyArray<Readonly<LifeEvent>> {
    const id = validateId(participantId, "ID участника");

    return sortChronologically(
        [...eventsById.values()].filter(
            (event) => event.participantIds.includes(id),
        ),
    ).map(copyLifeEvent);
}

/** Возвращает события указанного типа в хронологическом порядке. */
export function getLifeEventsByType(
    eventType: LifeEventType,
): ReadonlyArray<Readonly<LifeEvent>> {
    if (typeof eventType !== "string" || !eventType.trim()) {
        throw new Error("Тип жизненного события должен быть непустой строкой.");
    }

    return sortChronologically(
        [...eventsById.values()].filter(
            (event) => event.type === eventType,
        ),
    ).map(copyLifeEvent);
}

/** Возвращает количество событий в общем хранилище. */
export function getLifeEventCount(): number {
    return eventsById.size;
}

/**
 * Помечает событие отозванным, не удаляя его из исторического архива.
 * Исходные сведения и ссылки жизненных историй остаются доступными.
 */
export function retractLifeEvent(
    eventId: string,
    reason: string,
    retractedAtMinute: number,
): boolean {
    const id = validateId(eventId, "ID события");
    const normalizedReason = validateId(reason, "Причина отзыва");
    const event = eventsById.get(id);

    if (!event || event.status === "retracted") {
        return false;
    }

    if (
        !Number.isInteger(retractedAtMinute) ||
        retractedAtMinute < event.occurredAtMinute
    ) {
        throw new Error(
            "Время отзыва должно быть целым числом не раньше времени события.",
        );
    }

    eventsById.set(id, {
        ...event,
        status: "retracted",
        retraction: {
            reason: normalizedReason,
            retractedAtMinute,
        },
    });

    return true;
}

/**
 * Физическое удаление исторических событий запрещено.
 * Используй retractLifeEvent(), чтобы сохранить исходную запись и связи.
 *
 * @deprecated Физическое удаление разрушает ссылки историй и биографии.
 */
export function removeLifeEvent(_eventId: string): never {
    throw new Error(
        "Физическое удаление жизненных событий запрещено. Используй retractLifeEvent().",
    );
}

/** Очищает хранилище; предназначено для тестов и сброса симуляции. */
export function resetLifeEventStore(): void {
    eventsById.clear();
}
