import { getLifeEventById } from "./lifeEventStore";
import { getAllLifeStories, getAllLifeStoryIdRedirects } from "./lifeStoryStore";
import type { LifeStoryOrigin } from "./lifeStory";

export type LifeStoryIntegrityIssueCode =
    | "missing_event"
    | "event_participants_mismatch"
    | "chronology_violation"
    | "invalid_redirect"
    | "redirect_cycle"
    | "invalid_origin"
    | "participant_without_events";

export interface LifeStoryIntegrityIssue {
    code: LifeStoryIntegrityIssueCode;
    severity: "error" | "warning";
    storyId?: string;
    eventId?: string;
    redirectId?: string;
    message: string;
}

export interface LifeStoryIntegrityReport {
    checkedStories: number;
    checkedEventReferences: number;
    checkedRedirects: number;
    issues: ReadonlyArray<LifeStoryIntegrityIssue>;
    isValid: boolean;
}

/**
 * Выполняет только чтение хранилищ. Ничего не исправляет и не меняет.
 * Для событий с несколькими участниками достаточно пересечения хотя бы
 * с одним участником истории: индивидуальные истории могут ссылаться
 * на общее событие.
 */
export function inspectLifeStoryIntegrity(): LifeStoryIntegrityReport {
    const stories = getAllLifeStories();
    const redirects = getAllLifeStoryIdRedirects();
    const issues: LifeStoryIntegrityIssue[] = [];
    let checkedEventReferences = 0;

    const activeStoryIds = new Set(stories.map((story) => story.id));

    for (const story of stories) {
        if (
            story.origin !== ("manual" satisfies LifeStoryOrigin) &&
            story.origin !== "automatic" &&
            story.origin !== "script"
        ) {
            issues.push({
                code: "invalid_origin",
                severity: "error",
                storyId: story.id,
                message: `У истории "${story.id}" указано неизвестное происхождение.`,
            });
        }

        const storyParticipants = new Set(story.participantIds);
        const participantsWithEvents = new Set<string>();
        let previousMinute: number | undefined;

        for (const eventId of story.eventIds) {
            checkedEventReferences += 1;
            const event = getLifeEventById(eventId);

            if (!event) {
                issues.push({
                    code: "missing_event",
                    severity: "error",
                    storyId: story.id,
                    eventId,
                    message: `История "${story.id}" ссылается на отсутствующее событие "${eventId}".`,
                });
                continue;
            }

            const matchingParticipants = event.participantIds.filter((id) =>
                storyParticipants.has(id),
            );

            if (matchingParticipants.length === 0) {
                issues.push({
                    code: "event_participants_mismatch",
                    severity: "error",
                    storyId: story.id,
                    eventId,
                    message: `Ни один участник события "${eventId}" не входит в историю "${story.id}".`,
                });
            }

            for (const participantId of matchingParticipants) {
                participantsWithEvents.add(participantId);
            }

            if (
                previousMinute !== undefined &&
                event.occurredAtMinute < previousMinute
            ) {
                issues.push({
                    code: "chronology_violation",
                    severity: "error",
                    storyId: story.id,
                    eventId,
                    message: `Событие "${eventId}" нарушает хронологический порядок истории "${story.id}".`,
                });
            }

            previousMinute = event.occurredAtMinute;
        }

        for (const participantId of story.participantIds) {
            if (!participantsWithEvents.has(participantId)) {
                issues.push({
                    code: "participant_without_events",
                    severity: "warning",
                    storyId: story.id,
                    message: `Участник "${participantId}" истории "${story.id}" не встречается ни в одном доступном событии этой истории.`,
                });
            }
        }
    }

    let checkedRedirects = 0;
    for (const [oldId, targetId] of redirects) {
        checkedRedirects += 1;

        if (activeStoryIds.has(oldId)) {
            issues.push({
                code: "invalid_redirect",
                severity: "error",
                redirectId: oldId,
                message: `Устаревший ID "${oldId}" одновременно занят активной историей.`,
            });
        }

        const visited = new Set<string>([oldId]);
        let currentId = targetId;
        let invalid = false;

        while (redirects.has(currentId)) {
            if (visited.has(currentId)) {
                issues.push({
                    code: "redirect_cycle",
                    severity: "error",
                    redirectId: oldId,
                    message: `В цепочке перенаправления от "${oldId}" обнаружен цикл.`,
                });
                invalid = true;
                break;
            }

            visited.add(currentId);
            currentId = redirects.get(currentId)!;
        }

        if (!invalid && !activeStoryIds.has(currentId)) {
            issues.push({
                code: "invalid_redirect",
                severity: "error",
                redirectId: oldId,
                message: `Перенаправление "${oldId}" ведёт к отсутствующей истории "${currentId}".`,
            });
        }
    }

    return {
        checkedStories: stories.length,
        checkedEventReferences,
        checkedRedirects,
        issues,
        isValid: !issues.some((issue) => issue.severity === "error"),
    };
}
