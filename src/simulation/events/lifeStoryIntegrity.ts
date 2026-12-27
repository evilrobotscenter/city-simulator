import { getLifeEventById } from "./lifeEventStore";
import { getAllLifeStories, getAllLifeStoryIdRedirects } from "./lifeStoryStore";
import type { LifeStoryOrigin } from "./lifeStory";

export type LifeStoryIntegrityIssueCode =
    | "missing_event"
    | "retracted_event_in_story"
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

            if (event.status === "retracted") {
                issues.push({
                    code: "retracted_event_in_story",
                    severity: "warning",
                    storyId: story.id,
                    eventId,
                    message: `История "${story.id}" сохраняет ссылку на отозванное событие "${eventId}".`,
                });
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


const ISSUE_LABELS: Record<LifeStoryIntegrityIssueCode, string> = {
    missing_event: "Отсутствует событие",
    retracted_event_in_story: "История содержит отозванное событие",
    event_participants_mismatch: "Несовпадение участников",
    chronology_violation: "Нарушена хронология",
    invalid_redirect: "Некорректное перенаправление",
    redirect_cycle: "Цикл перенаправлений",
    invalid_origin: "Некорректное происхождение",
    participant_without_events: "Участник без связанных событий",
};

/**
 * Преобразует результат диагностики в удобный текстовый отчёт.
 * Функция форматирования не обращается к хранилищам и ничего не изменяет.
 */
export function formatLifeStoryIntegrityReport(
    report: LifeStoryIntegrityReport,
): string {
    const errors = report.issues.filter((issue) => issue.severity === "error");
    const warnings = report.issues.filter((issue) => issue.severity === "warning");

    const lines = [
        "=== ПРОВЕРКА ЖИЗНЕННЫХ ИСТОРИЙ ===",
        "",
        `Проверено историй: ${report.checkedStories}`,
        `Проверено ссылок на события: ${report.checkedEventReferences}`,
        `Проверено перенаправлений: ${report.checkedRedirects}`,
        "",
        `ОШИБКИ: ${errors.length}`,
        `ПРЕДУПРЕЖДЕНИЯ: ${warnings.length}`,
    ];

    if (report.issues.length > 0) {
        lines.push("");

        for (const issue of report.issues) {
            const prefix = issue.severity === "error"
                ? "[ОШИБКА]"
                : "[ПРЕДУПРЕЖДЕНИЕ]";
            const label = ISSUE_LABELS[issue.code] ?? issue.code;
            const subject = issue.storyId
                ? ` История: ${issue.storyId}.`
                : issue.redirectId
                    ? ` ID перенаправления: ${issue.redirectId}.`
                    : "";

            lines.push(`${prefix} ${label}.${subject} ${issue.message}`);
        }
    }

    lines.push(
        "",
        report.isValid
            ? "Результат: ошибок целостности не обнаружено."
            : "Результат: обнаружены ошибки целостности.",
    );

    return lines.join("\n");
}
