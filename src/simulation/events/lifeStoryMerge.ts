import type { LifeEvent } from "./lifeEvent";
import type { LifeEventType } from "./lifeEventCatalog";
import type { LifeStory } from "./lifeStory";
import { getLifeEventById } from "./lifeEventStore";
import {
    applyLifeStoryMerge,
    getLifeStoryById,
    resolveLifeStoryId,
} from "./lifeStoryStore";

/**
 * Типы событий, которые формируют общие истории отношений.
 * marriage и divorce включены намеренно: builder относит их к общей
 * истории отношений, хотя в каталоге событий они находятся в категории family.
 */
const RELATIONSHIP_EVENT_TYPES: ReadonlySet<LifeEventType> = new Set([
    "met_person",
    "became_friends",
    "friendship_ended",
    "started_romantic_relationship",
    "romantic_relationship_ended",
    "marriage",
    "divorce",
    "serious_conflict",
    "reconciliation",
]);

/** Проверяет, относится ли тип события к общей истории отношений. */
export function isRelationshipLifeEventType(type: LifeEventType): boolean {
    return RELATIONSHIP_EVENT_TYPES.has(type);
}

export interface LifeStoryMergeResult {
    eventId: string;
    primaryStoryId: string;
    redirectedStoryId: string | null;
    alreadyMerged: boolean;
    story: Readonly<LifeStory>;
}

function getRequiredEvent(eventId: string): Readonly<LifeEvent> {
    if (typeof eventId !== "string" || !eventId.trim()) {
        throw new Error("ID связывающего события должен быть непустой строкой.");
    }

    const event = getLifeEventById(eventId.trim());

    if (!event) {
        throw new Error(`Жизненное событие с ID "${eventId.trim()}" не найдено.`);
    }
    if (event.status === "retracted") {
        throw new Error(`Отозванное событие "${eventId.trim()}" нельзя использовать для объединения историй.`);
    }

    if (!RELATIONSHIP_EVENT_TYPES.has(event.type)) {
        throw new Error("Объединять истории можно только связывающим событием отношений.");
    }

    return event;
}

function getRelationshipEvents(story: Readonly<LifeStory>): ReadonlyArray<Readonly<LifeEvent>> {
    return story.eventIds.map((eventId) => {
        const event = getLifeEventById(eventId);

        if (!event) {
            throw new Error(
                `Событие "${eventId}" из истории "${story.id}" не найдено.`,
            );
        }
        if (event.status === "retracted") {
            throw new Error(
                `Отозванное событие "${eventId}" нельзя использовать при объединении историй.`,
            );
        }

        if (!RELATIONSHIP_EVENT_TYPES.has(event.type)) {
            throw new Error(
                `История "${story.id}" содержит событие, не относящееся к отношениям.`,
            );
        }

        return event;
    });
}

/** Проверяет, что событие напрямую связывает разные ветви участников двух историй. */
export function hasDirectRelationshipLink(
    event: Readonly<LifeEvent>,
    first: Readonly<LifeStory>,
    second: Readonly<LifeStory>,
): boolean {
    if (!isRelationshipLifeEventType(event.type)) return false;
    const firstParticipants = new Set(first.participantIds);
    const secondParticipants = new Set(second.participantIds);
    const firstOnly = first.participantIds.filter((id) => !secondParticipants.has(id));
    const secondOnly = second.participantIds.filter((id) => !firstParticipants.has(id));
    const eventParticipants = new Set(event.participantIds);

    // Если у историй есть разные ветви участников, связывающее событие
    // должно напрямую затронуть хотя бы одного участника каждой ветви.
    if (firstOnly.length > 0 && secondOnly.length > 0) {
        return firstOnly.some((id) => eventParticipants.has(id)) &&
            secondOnly.some((id) => eventParticipants.has(id));
    }

    // Для историй с одинаковым или полностью вложенным составом участников
    // достаточно события между двумя разными участниками обеих историй.
    return first.participantIds.some((firstId) =>
        eventParticipants.has(firstId) &&
        second.participantIds.some((secondId) =>
            secondId !== firstId && eventParticipants.has(secondId),
        ),
    );
}

function getEarliestMinute(events: ReadonlyArray<Readonly<LifeEvent>>): number {
    return Math.min(...events.map((event) => event.occurredAtMinute));
}

/**
 * Объединяет две истории отношений при появлении прямого связывающего события.
 *
 * Основной становится история с самым ранним событием. При равном времени
 * сохраняется первая история из аргументов. Объединять истории разного
 * происхождения нельзя: это защищает ручной и сюжетный контент от смешивания
 * с автоматически собранными историями.
 */
export function mergeLifeStoriesForLinkingEvent(
    eventId: string,
    firstStoryId: string,
    secondStoryId: string,
): LifeStoryMergeResult {
    const linkingEvent = getRequiredEvent(eventId);
    const firstId = resolveLifeStoryId(firstStoryId);
    const secondId = resolveLifeStoryId(secondStoryId);
    const firstStory = getLifeStoryById(firstId);
    const secondStory = getLifeStoryById(secondId);

    if (!firstStory || !secondStory) {
        throw new Error("Обе жизненные истории должны существовать.");
    }

    if (firstId === secondId) {
        return {
            eventId: linkingEvent.id,
            primaryStoryId: firstId,
            redirectedStoryId: null,
            alreadyMerged: true,
            story: firstStory,
        };
    }

    if (firstStory.origin !== secondStory.origin) {
        throw new Error("Нельзя объединять жизненные истории разного происхождения.");
    }

    const firstEvents = getRelationshipEvents(firstStory);
    const secondEvents = getRelationshipEvents(secondStory);

    if (!hasDirectRelationshipLink(linkingEvent, firstStory, secondStory)) {
        throw new Error(
            "Событие не связывает участников обеих историй напрямую.",
        );
    }

    const primaryIsFirst =
        getEarliestMinute(firstEvents) <= getEarliestMinute(secondEvents);
    const primaryStory = primaryIsFirst ? firstStory : secondStory;
    const secondaryStory = primaryIsFirst ? secondStory : firstStory;

    const eventIds = [...new Set([
        ...primaryStory.eventIds,
        ...secondaryStory.eventIds,
        linkingEvent.id,
    ])];

    const eventsById = new Map<string, Readonly<LifeEvent>>();
    for (const event of [...firstEvents, ...secondEvents, linkingEvent]) {
        eventsById.set(event.id, event);
    }

    const sortedEventIds = eventIds.sort((leftId, rightId) =>
        eventsById.get(leftId)!.occurredAtMinute -
        eventsById.get(rightId)!.occurredAtMinute,
    );

    const participantIds = [...new Set([
        ...primaryStory.participantIds,
        ...secondaryStory.participantIds,
        ...linkingEvent.participantIds,
    ])];

    const mergedStory: LifeStory = {
        id: primaryStory.id,
        title: primaryStory.title,
        description: primaryStory.description,
        participantIds,
        eventIds: sortedEventIds,
        origin: primaryStory.origin,
        status: "active",
    };

    applyLifeStoryMerge(
        primaryStory.id,
        secondaryStory.id,
        mergedStory,
    );

    return {
        eventId: linkingEvent.id,
        primaryStoryId: primaryStory.id,
        redirectedStoryId: secondaryStory.id,
        alreadyMerged: false,
        story: getLifeStoryById(primaryStory.id)!,
    };
}


export interface LifeStoryEventIntegrationResult {
    storyId: string | null;
    merged: boolean;
}

/**
 * Проверяет автоматически созданные истории участников нового события
 * и объединяет подходящие истории отношений, если событие напрямую связывает их.
 *
 * Ручные и сюжетные истории игнорируются. Если событие уже находится
 * в одной из подходящих историй, возвращается эта история: это защищает
 * builder от создания дубликата при повторной обработке.
 */
export function integrateRelationshipEventWithExistingStories(
    eventId: string,
    candidateStoryIds: ReadonlyArray<string>,
): LifeStoryEventIntegrationResult {
    const linkingEvent = getRequiredEvent(eventId);
    const candidateIds = [...new Set(
        candidateStoryIds.map((id) => resolveLifeStoryId(id)),
    )];

    const relationshipStories = candidateIds
        .map((id) => getLifeStoryById(id))
        .filter((story): story is NonNullable<typeof story> => story !== undefined)
        .filter((story) => story.origin === "automatic")
        .filter((story) => {
            const events = story.eventIds.map((id) => {
                const event = getLifeEventById(id);
                if (!event) {
                    throw new Error(
                        `Событие "${id}" из истории "${story.id}" не найдено.`,
                    );
                }
                if (event.status === "retracted") {
                    throw new Error(
                        `Отозванное событие "${id}" нельзя использовать при объединении историй.`,
                    );
                }
                return event;
            });

            return events.every((event) =>
                RELATIONSHIP_EVENT_TYPES.has(event.type),
            );
        });

    const existingStory = relationshipStories.find((story) =>
        story.eventIds.includes(linkingEvent.id),
    );

    if (existingStory) {
        return {
            storyId: resolveLifeStoryId(existingStory.id),
            merged: false,
        };
    }

    let merged = false;

    while (true) {
        const currentStoriesById = new Map<string, Readonly<LifeStory>>();

        for (const story of relationshipStories) {
            const currentId = resolveLifeStoryId(story.id);
            const currentStory = getLifeStoryById(currentId);

            if (currentStory) {
                currentStoriesById.set(currentId, currentStory);
            }
        }

        const currentStories = [...currentStoriesById.values()];

        let mergeOccurred = false;

        for (let firstIndex = 0; firstIndex < currentStories.length; firstIndex += 1) {
            for (
                let secondIndex = firstIndex + 1;
                secondIndex < currentStories.length;
                secondIndex += 1
            ) {
                const first = currentStories[firstIndex];
                const second = currentStories[secondIndex];

                if (!hasDirectRelationshipLink(linkingEvent, first, second)) {
                    continue;
                }

                mergeLifeStoriesForLinkingEvent(
                    linkingEvent.id,
                    first.id,
                    second.id,
                );
                merged = true;
                mergeOccurred = true;
                break;
            }

            if (mergeOccurred) break;
        }

        if (!mergeOccurred) break;
    }

    if (!merged) {
        return { storyId: null, merged: false };
    }

    const finalStory = candidateIds
        .map((id) => getLifeStoryById(id))
        .find((story) => story?.eventIds.includes(linkingEvent.id));

    return {
        storyId: finalStory ? resolveLifeStoryId(finalStory.id) : null,
        merged: true,
    };
}
