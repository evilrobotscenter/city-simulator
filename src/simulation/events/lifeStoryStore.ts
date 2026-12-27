import {
    createLifeStory,
    type LifeStory,
    type LifeStoryInput,
} from "./lifeStory";
import { getLifeEventById } from "./lifeEventStore";

/**
 * Отдельное хранилище связных жизненных историй.
 *
 * Истории ссылаются на события по ID, но не владеют ими.
 * Удаление истории не удаляет события, а удаление события не изменяет
 * автоматически связанные с ним истории.
 */
const storiesById = new Map<string, LifeStory>();

function validateId(value: string, label: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${label} должен быть непустой строкой.`);
    }

    return value.trim();
}

function copyLifeStory(story: LifeStory): LifeStory {
    return {
        ...story,
        participantIds: [...story.participantIds],
        eventIds: [...story.eventIds],
    };
}

function getRequiredStory(storyId: string): LifeStory {
    const id = validateId(storyId, "ID истории");
    const story = storiesById.get(id);

    if (!story) {
        throw new Error(`Жизненная история с ID "${id}" не найдена.`);
    }

    return story;
}

/** Добавляет историю. Повторный ID истории запрещён. */
export function addLifeStory(input: LifeStoryInput): void {
    const story = createLifeStory(input);

    if (storiesById.has(story.id)) {
        throw new Error(`Жизненная история с ID "${story.id}" уже существует.`);
    }

    storiesById.set(story.id, story);
}

/** Возвращает историю по ID или undefined, если она не найдена. */
export function getLifeStoryById(
    storyId: string,
): Readonly<LifeStory> | undefined {
    const id = validateId(storyId, "ID истории");
    const story = storiesById.get(id);

    return story ? copyLifeStory(story) : undefined;
}

/** Возвращает все истории в порядке их добавления. */
export function getAllLifeStories(): ReadonlyArray<Readonly<LifeStory>> {
    return [...storiesById.values()].map(copyLifeStory);
}

/** Возвращает истории, в которых участвует указанный персонаж. */
export function getLifeStoriesByParticipant(
    participantId: string,
): ReadonlyArray<Readonly<LifeStory>> {
    const id = validateId(participantId, "ID участника");

    return [...storiesById.values()]
        .filter((story) => story.participantIds.includes(id))
        .map(copyLifeStory);
}

/** Возвращает истории, содержащие указанное жизненное событие. */
export function getLifeStoriesByEvent(
    eventId: string,
): ReadonlyArray<Readonly<LifeStory>> {
    const id = validateId(eventId, "ID события");

    return [...storiesById.values()]
        .filter((story) => story.eventIds.includes(id))
        .map(copyLifeStory);
}

/** Возвращает количество историй в хранилище. */
export function getLifeStoryCount(): number {
    return storiesById.size;
}

/** Удаляет историю по ID. Возвращает true, если она существовала. */
export function removeLifeStory(storyId: string): boolean {
    const id = validateId(storyId, "ID истории");
    return storiesById.delete(id);
}

/**
 * Добавляет существующее событие в историю.
 *
 * Событие вставляется по occurredAtMinute. При одинаковом времени новое
 * событие ставится после уже находящихся в истории событий с тем же временем.
 * Если одна из старых ссылок ведёт на отсутствующее событие, операция
 * отклоняется: без его времени нельзя гарантировать хронологический порядок.
 */
export function addLifeEventToStory(
    storyId: string,
    eventId: string,
): void {
    const story = getRequiredStory(storyId);
    const normalizedEventId = validateId(eventId, "ID события");

    if (story.eventIds.includes(normalizedEventId)) {
        throw new Error(
            `Событие "${normalizedEventId}" уже входит в историю "${story.id}".`,
        );
    }

    const newEvent = getLifeEventById(normalizedEventId);

    if (!newEvent) {
        throw new Error(
            `Жизненное событие с ID "${normalizedEventId}" не найдено.`,
        );
    }

    const existingEvents = story.eventIds.map((existingEventId) => {
        const event = getLifeEventById(existingEventId);

        if (!event) {
            throw new Error(
                `Невозможно упорядочить историю: событие "${existingEventId}" не найдено.`,
            );
        }

        return event;
    });

    const insertionIndex = existingEvents.findIndex(
        (event) => event.occurredAtMinute > newEvent.occurredAtMinute,
    );

    const nextEventIds = [...story.eventIds];
    if (insertionIndex === -1) {
        nextEventIds.push(normalizedEventId);
    } else {
        nextEventIds.splice(insertionIndex, 0, normalizedEventId);
    }

    storiesById.set(story.id, {
        ...story,
        eventIds: nextEventIds,
    });
}

/**
 * Удаляет ссылку на событие из истории.
 * Само событие в общем хранилище не удаляется.
 * Нельзя оставить историю без единого события.
 */
export function removeLifeEventFromStory(
    storyId: string,
    eventId: string,
): boolean {
    const id = validateId(storyId, "ID истории");
    const normalizedEventId = validateId(eventId, "ID события");
    const story = storiesById.get(id);

    if (!story || !story.eventIds.includes(normalizedEventId)) {
        return false;
    }

    if (story.eventIds.length === 1) {
        throw new Error("Нельзя удалить последнее событие жизненной истории.");
    }

    storiesById.set(id, {
        ...story,
        eventIds: story.eventIds.filter(
            (existingEventId) => existingEventId !== normalizedEventId,
        ),
    });

    return true;
}

/** Добавляет участника в историю. Повторное добавление запрещено. */
export function addLifeStoryParticipant(
    storyId: string,
    participantId: string,
): void {
    const story = getRequiredStory(storyId);
    const normalizedParticipantId = validateId(
        participantId,
        "ID участника",
    );

    if (story.participantIds.includes(normalizedParticipantId)) {
        throw new Error(
            `Персонаж "${normalizedParticipantId}" уже участвует в истории "${story.id}".`,
        );
    }

    storiesById.set(story.id, {
        ...story,
        participantIds: [...story.participantIds, normalizedParticipantId],
    });
}

/**
 * Удаляет участника из истории.
 * Нельзя оставить историю без участников.
 */
export function removeLifeStoryParticipant(
    storyId: string,
    participantId: string,
): boolean {
    const id = validateId(storyId, "ID истории");
    const normalizedParticipantId = validateId(
        participantId,
        "ID участника",
    );
    const story = storiesById.get(id);

    if (!story || !story.participantIds.includes(normalizedParticipantId)) {
        return false;
    }

    if (story.participantIds.length === 1) {
        throw new Error("Нельзя удалить последнего участника жизненной истории.");
    }

    storiesById.set(id, {
        ...story,
        participantIds: story.participantIds.filter(
            (existingId) => existingId !== normalizedParticipantId,
        ),
    });

    return true;
}

/** Очищает хранилище; предназначено для тестов и сброса симуляции. */
export function resetLifeStoryStore(): void {
    storiesById.clear();
}
