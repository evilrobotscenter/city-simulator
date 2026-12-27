import type { ScheduledTimeEvent } from "./types";

export function createTimeEvent(
    id: string,
    scheduledMinute: number,
    type: string,
    payload?: unknown,
): ScheduledTimeEvent {
    if (!id.trim()) {
        throw new Error("Событие должно иметь идентификатор.");
    }

    if (
        !Number.isSafeInteger(scheduledMinute) ||
        scheduledMinute < 0
    ) {
        throw new Error(
            "Время события должно быть целым неотрицательным числом.",
        );
    }

    if (!type.trim()) {
        throw new Error("У события должен быть указан тип.");
    }

    return {
        id,
        scheduledMinute,
        type,
        payload,
        processed: false,
    };
}

export function addTimeEvent(
    events: ScheduledTimeEvent[],
    event: ScheduledTimeEvent,
): ScheduledTimeEvent[] {
    if (events.some((item) => item.id === event.id)) {
        throw new Error(
            `Событие с идентификатором "${event.id}" уже существует.`,
        );
    }

    return [...events, event].sort(
        (a, b) => a.scheduledMinute - b.scheduledMinute,
    );
}

export function getDueTimeEvents(
    events: ScheduledTimeEvent[],
    currentMinute: number,
): ScheduledTimeEvent[] {
    if (
        !Number.isSafeInteger(currentMinute) ||
        currentMinute < 0
    ) {
        throw new Error("Некорректное текущее игровое время.");
    }

    return events.filter(
        (event) =>
            !event.processed &&
            event.scheduledMinute <= currentMinute,
    );
}

export function markTimeEventProcessed(
    events: ScheduledTimeEvent[],
    eventId: string,
): ScheduledTimeEvent[] {
    const eventExists = events.some(
        (event) => event.id === eventId,
    );

    if (!eventExists) {
        throw new Error(
            `Событие "${eventId}" не найдено.`,
        );
    }

    return events.map((event) =>
        event.id === eventId
            ? { ...event, processed: true }
            : event,
    );
}

export function removeTimeEvent(
    events: ScheduledTimeEvent[],
    eventId: string,
): ScheduledTimeEvent[] {
    return events.filter(
        (event) => event.id !== eventId,
    );
}