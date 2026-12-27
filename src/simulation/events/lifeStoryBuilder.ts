import type { LifeEvent } from "./lifeEvent";
import type { LifeEventType } from "./lifeEventCatalog";
import { getLifeEventById } from "./lifeEventStore";
import {
    addLifeEventToStory,
    addLifeStory,
    getLifeStoriesByParticipant,
    getLifeStoryById,
} from "./lifeStoryStore";
import {
    integrateRelationshipEventWithExistingStories,
} from "./lifeStoryMerge";

export type LifeStoryGroupCategory =
    | "personal"
    | "relationships"
    | "family"
    | "work"
    | "finances"
    | "housing"
    | "health"
    | "education"
    | "social";

export type LifeStoryGrouping = "individual" | "shared";

export type LifeStoryGroupingCategory = LifeStoryGroupCategory;

interface LifeStoryGroupingRule {
    category: LifeStoryGroupCategory;
    grouping: LifeStoryGrouping;
    title: string;
}

const RULES: Readonly<Record<LifeEventType, LifeStoryGroupingRule>> = {
    moved_to_city: { category: "personal", grouping: "individual", title: "Жизнь в новом городе" },
    moved_away: { category: "personal", grouping: "individual", title: "Переезд и новая жизнь" },
    personal_milestone: { category: "personal", grouping: "individual", title: "Личные достижения" },
    life_crisis: { category: "personal", grouping: "individual", title: "Жизненные испытания" },
    met_person: { category: "relationships", grouping: "shared", title: "История знакомства" },
    became_friends: { category: "relationships", grouping: "shared", title: "История отношений" },
    friendship_ended: { category: "relationships", grouping: "shared", title: "История отношений" },
    started_romantic_relationship: { category: "relationships", grouping: "shared", title: "История отношений" },
    romantic_relationship_ended: { category: "relationships", grouping: "shared", title: "История отношений" },
    marriage: { category: "relationships", grouping: "shared", title: "История отношений" },
    divorce: { category: "relationships", grouping: "shared", title: "История отношений" },
    serious_conflict: { category: "relationships", grouping: "shared", title: "История отношений" },
    reconciliation: { category: "relationships", grouping: "shared", title: "История отношений" },
    pregnancy: { category: "family", grouping: "individual", title: "Семейная жизнь" },
    child_born: { category: "family", grouping: "individual", title: "Семейная жизнь" },
    adoption: { category: "family", grouping: "individual", title: "Семейная жизнь" },
    child_left_home: { category: "family", grouping: "individual", title: "Семейная жизнь" },
    family_member_died: { category: "family", grouping: "individual", title: "Семейная жизнь" },
    got_job: { category: "work", grouping: "individual", title: "Профессиональная жизнь" },
    lost_job: { category: "work", grouping: "individual", title: "Профессиональная жизнь" },
    changed_job: { category: "work", grouping: "individual", title: "Профессиональная жизнь" },
    promotion: { category: "work", grouping: "individual", title: "Профессиональная жизнь" },
    retirement: { category: "work", grouping: "individual", title: "Профессиональная жизнь" },
    financial_gain: { category: "finances", grouping: "individual", title: "Финансовая история" },
    financial_loss: { category: "finances", grouping: "individual", title: "Финансовая история" },
    took_on_debt: { category: "finances", grouping: "individual", title: "Финансовая история" },
    paid_off_debt: { category: "finances", grouping: "individual", title: "Финансовая история" },
    moved_home: { category: "housing", grouping: "individual", title: "История жилья" },
    started_cohabitation: { category: "housing", grouping: "individual", title: "История жилья" },
    ended_cohabitation: { category: "housing", grouping: "individual", title: "История жилья" },
    illness_started: { category: "health", grouping: "individual", title: "История здоровья" },
    injury_sustained: { category: "health", grouping: "individual", title: "История здоровья" },
    recovered: { category: "health", grouping: "individual", title: "История здоровья" },
    started_education: { category: "education", grouping: "individual", title: "История образования" },
    graduated: { category: "education", grouping: "individual", title: "История образования" },
    joined_community: { category: "social", grouping: "individual", title: "Общественная жизнь" },
    left_community: { category: "social", grouping: "individual", title: "Общественная жизнь" },
    major_social_event: { category: "social", grouping: "individual", title: "Общественная жизнь" },
};

export interface LifeStoryBuildResult {
    eventId: string;
    storyIds: string[];
    createdStoryIds: string[];
    updatedStoryIds: string[];
    /** Истории, которые обновились именно из-за объединения. */
    mergedStoryIds: string[];
}

interface StoryTarget {
    id: string;
    title: string;
    participantIds: string[];
}

/**
 * Определяет группы историй для события.
 * Личные категории создают отдельную историю для каждого участника.
 * События отношений объединяются в общую историю для одного и того же набора участников.
 */
function getStoryTargets(event: LifeEvent): StoryTarget[] {
    const rule = RULES[event.type];

    if (rule.grouping === "individual") {
        return event.participantIds.map((participantId) => ({
            id: `auto:${rule.category}:${encodeURIComponent(participantId)}`,
            title: rule.title,
            participantIds: [participantId],
        }));
    }

    const participants = [...event.participantIds].sort();
    const participantKey = participants.map(encodeURIComponent).join("|");

    return [{
        id: `auto:${rule.category}:${participantKey}`,
        title: rule.title,
        participantIds: participants,
    }];
}

/**
 * Включает событие в автоматически формируемые жизненные истории.
 * Перед созданием новой общей истории отношений проверяет, не связывает ли
 * событие уже существующие автоматически собранные истории разных участников.
 */
export function buildLifeStoriesForEvent(eventId: string): LifeStoryBuildResult {
    if (typeof eventId !== "string" || !eventId.trim()) {
        throw new Error("ID жизненного события должен быть непустой строкой.");
    }

    const normalizedEventId = eventId.trim();
    const event = getLifeEventById(normalizedEventId);

    if (!event) {
        throw new Error(`Жизненное событие с ID "${normalizedEventId}" не найдено.`);
    }
    if (event.status === "retracted") {
        throw new Error(`Отозванное событие "${normalizedEventId}" нельзя включить в автоматическую историю.`);
    }

    const result: LifeStoryBuildResult = {
        eventId: normalizedEventId,
        storyIds: [],
        createdStoryIds: [],
        updatedStoryIds: [],
        mergedStoryIds: [],
    };

    const rule = RULES[event.type];

    if (rule.grouping === "shared") {
        const candidateStories = new Map(
            event.participantIds.flatMap((participantId) =>
                getLifeStoriesByParticipant(participantId),
            ).map((story) => [story.id, story] as const),
        );

        const integration = integrateRelationshipEventWithExistingStories(
            event.id,
            [...candidateStories.keys()],
        );

        if (integration.storyId) {
            result.storyIds.push(integration.storyId);
            if (integration.merged) {
                result.updatedStoryIds.push(integration.storyId);
                result.mergedStoryIds.push(integration.storyId);
            }
            return result;
        }
    }

    for (const target of getStoryTargets(event)) {
        const existingStory = getLifeStoryById(target.id);

        if (!existingStory) {
            addLifeStory({
                id: target.id,
                title: target.title,
                description: "Автоматически собранная история значимых жизненных событий.",
                participantIds: target.participantIds,
                eventIds: [event.id],
                origin: "automatic",
            });
            result.createdStoryIds.push(target.id);
        } else if (existingStory.origin !== "automatic") {
            throw new Error(
                `Нельзя автоматически изменять историю "${target.id}", созданную не builder.`,
            );
        } else if (!existingStory.eventIds.includes(event.id)) {
            addLifeEventToStory(target.id, event.id);
            result.updatedStoryIds.push(target.id);
        }

        result.storyIds.push(target.id);
    }

    return result;
}


/** Возвращает тематическую категорию, по которой builder группирует событие. */
export function getLifeStoryGroupingCategory(
    eventType: LifeEventType,
): LifeStoryGroupingCategory {
    return RULES[eventType].category;
}
