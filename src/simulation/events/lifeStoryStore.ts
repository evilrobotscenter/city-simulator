import {
    createLifeStory,
    type LifeStory,
    type LifeStoryInput,
} from "./lifeStory";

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

/** Очищает хранилище; предназначено для тестов и сброса симуляции. */
export function resetLifeStoryStore(): void {
    storiesById.clear();
}
