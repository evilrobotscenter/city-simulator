import { getLifeEventById } from "./lifeEventStore";
import { getAllLifeStories } from "./lifeStoryStore";
import { inspectLifeStoryDiagnostics, type LifeStoryDiagnosticsReport } from "./lifeStoryDiagnostics";
import { getLifeStoryGroupingCategory, type LifeStoryGroupingCategory } from "./lifeStoryBuilder";
import { isRelationshipLifeEventType } from "./lifeStoryMerge";

export type LifeStoryCategoryRepairGrouping = "individual" | "shared";

export interface LifeStoryCategoryRepairEventPlan {
    eventId: string;
    category: LifeStoryGroupingCategory;
    grouping: LifeStoryCategoryRepairGrouping;
    participantIds: ReadonlyArray<string>;
}

export interface LifeStoryCategoryRepairGroup {
    category: LifeStoryGroupingCategory;
    grouping: LifeStoryCategoryRepairGrouping;
    eventIds: ReadonlyArray<string>;
    participantIds: ReadonlyArray<string>;
}

export interface LifeStoryCategoryRepairStoryPlan {
    storyId: string;
    title: string;
    groups: ReadonlyArray<LifeStoryCategoryRepairGroup>;
}

export type LifeStoryCategoryRepairPreviewStatus =
    | "ready"
    | "no_changes"
    | "blocked";

export interface LifeStoryCategoryRepairPreview {
    status: LifeStoryCategoryRepairPreviewStatus;
    diagnostics: LifeStoryDiagnosticsReport;
    mixedStories: ReadonlyArray<LifeStoryCategoryRepairStoryPlan>;
    eventsToRebuild: ReadonlyArray<LifeStoryCategoryRepairEventPlan>;
    affectedStories: number;
    affectedEvents: number;
    manualAndScriptStoriesWillBePreserved: true;
    changesApplied: false;
}

/**
 * Готовит read-only план перестройки автоматических историй,
 * содержащих события разных тематических категорий.
 *
 * План группирует события по правилам builder. Фактическое распределение
 * участников выполняется builder при последующей перестройке.
 * При ошибках целостности планирование блокируется.
 */
export function previewLifeStoryCategoryRepair(): LifeStoryCategoryRepairPreview {
    const diagnostics = inspectLifeStoryDiagnostics();

    if (!diagnostics.integrity.isValid) {
        return createPreview("blocked", diagnostics, [], []);
    }

    const stories = getAllLifeStories().filter(
        (story) => story.origin === "automatic",
    );
    const mixedStories: LifeStoryCategoryRepairStoryPlan[] = [];
    const eventsById = new Map<string, LifeStoryCategoryRepairEventPlan>();

    for (const story of stories) {
        const groupsByCategory = new Map<
            LifeStoryGroupingCategory,
            {
                grouping: LifeStoryCategoryRepairGrouping;
                eventIds: string[];
                participantIds: Set<string>;
            }
        >();

        for (const eventId of story.eventIds) {
            const event = getLifeEventById(eventId);

            // Целостность проверена выше; эта защита оставляет preview безопасным
            // даже если хранилище изменится между проверками.
            if (!event) {
                return createPreview("blocked", diagnostics, [], []);
            }

            const category = getLifeStoryGroupingCategory(event.type);
            const grouping = isRelationshipLifeEventType(event.type)
                ? "shared"
                : "individual";
            const group = groupsByCategory.get(category) ?? {
                grouping,
                eventIds: [],
                participantIds: new Set<string>(),
            };

            group.eventIds.push(event.id);
            for (const participantId of event.participantIds) {
                group.participantIds.add(participantId);
            }
            groupsByCategory.set(category, group);

            if (!eventsById.has(event.id)) {
                eventsById.set(event.id, {
                    eventId: event.id,
                    category,
                    grouping,
                    participantIds: [...event.participantIds],
                });
            }
        }

        if (groupsByCategory.size <= 1) continue;

        mixedStories.push({
            storyId: story.id,
            title: story.title,
            groups: [...groupsByCategory.entries()].map(([category, group]) => ({
                category,
                grouping: group.grouping,
                eventIds: [...group.eventIds],
                participantIds: [...group.participantIds],
            })),
        });
    }

    const eventsToRebuild = [...eventsById.values()].filter((eventPlan) =>
        mixedStories.some((storyPlan) =>
            storyPlan.groups.some((group) =>
                group.eventIds.includes(eventPlan.eventId),
            ),
        ),
    );

    return createPreview(
        mixedStories.length > 0 ? "ready" : "no_changes",
        diagnostics,
        mixedStories,
        eventsToRebuild,
    );
}

function createPreview(
    status: LifeStoryCategoryRepairPreviewStatus,
    diagnostics: LifeStoryDiagnosticsReport,
    mixedStories: ReadonlyArray<LifeStoryCategoryRepairStoryPlan>,
    eventsToRebuild: ReadonlyArray<LifeStoryCategoryRepairEventPlan>,
): LifeStoryCategoryRepairPreview {
    return {
        status,
        diagnostics,
        mixedStories,
        eventsToRebuild,
        affectedStories: mixedStories.length,
        affectedEvents: eventsToRebuild.length,
        manualAndScriptStoriesWillBePreserved: true,
        changesApplied: false,
    };
}

/** Формирует читаемый отчёт по предварительному плану без доступа к хранилищам. */
export function formatLifeStoryCategoryRepairPreview(
    preview: LifeStoryCategoryRepairPreview,
): string {
    const lines = [
        "=== ПРЕДВАРИТЕЛЬНЫЙ ПРОСМОТР ИСПРАВЛЕНИЯ КАТЕГОРИЙ ===",
        "",
        `Статус: ${preview.status}`,
        `Автоматических историй со смешанными категориями: ${preview.affectedStories}`,
        `Событий для повторной обработки: ${preview.affectedEvents}`,
        "Ручные и сюжетные истории будут сохранены.",
        "Изменения не применялись.",
    ];

    for (const story of preview.mixedStories) {
        lines.push("", `История: ${story.title} (ID: ${story.storyId})`);
        for (const group of story.groups) {
            lines.push(
                `  Категория: ${group.category} (${group.grouping})`,
                `  События: ${group.eventIds.join(", ")}`,
                `  Участники: ${group.participantIds.join(", ")}`,
            );
        }
    }

    if (preview.status === "blocked") {
        lines.push(
            "",
            "Планирование заблокировано: сначала необходимо устранить ошибки целостности.",
        );
    } else if (preview.status === "no_changes") {
        lines.push("", "Смешанных тематических категорий не обнаружено.");
    }

    return lines.join("\n");
}
