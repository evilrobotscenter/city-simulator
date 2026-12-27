import { inspectLifeStoryDiagnostics, type LifeStoryDiagnosticsReport } from "./lifeStoryDiagnostics";
import { getAllLifeStories } from "./lifeStoryStore";

export interface LifeStoryMergeRepairPairPlan {
    storyIds: readonly [string, string];
    storyTitles: readonly [string, string];
    linkingEventIds: ReadonlyArray<string>;
}

export type LifeStoryMergeRepairPreviewStatus =
    | "ready"
    | "no_changes"
    | "blocked";

export interface LifeStoryMergeRepairPreview {
    status: LifeStoryMergeRepairPreviewStatus;
    diagnostics: LifeStoryDiagnosticsReport;
    candidatePairs: ReadonlyArray<LifeStoryMergeRepairPairPlan>;
    affectedStoryIds: ReadonlyArray<string>;
    linkingEventIds: ReadonlyArray<string>;
    affectedStories: number;
    affectedEvents: number;
    manualAndScriptStoriesWillBePreserved: true;
    changesApplied: false;
}

/**
 * Готовит read-only план объединения автоматических историй отношений.
 *
 * Кандидаты берутся из диагностики качества, которая учитывает только
 * автоматические relationship-only истории и требует прямой связи между
 * разными ветвями участников. При ошибках целостности планирование блокируется.
 */
export function previewLifeStoryMergeRepair(): LifeStoryMergeRepairPreview {
    const diagnostics = inspectLifeStoryDiagnostics();

    if (!diagnostics.integrity.isValid) {
        return createPreview("blocked", diagnostics, []);
    }

    const storiesById = new Map(
        getAllLifeStories()
            .filter((story) => story.origin === "automatic")
            .map((story) => [story.id, story] as const),
    );
    const candidatePairs: LifeStoryMergeRepairPairPlan[] = [];

    for (const issue of diagnostics.quality.issues) {
        if (
            issue.code !== "unmerged_relationship_stories" ||
            !issue.storyIds ||
            issue.storyIds.length !== 2 ||
            !issue.linkingEventIds ||
            issue.linkingEventIds.length === 0
        ) {
            continue;
        }

        const first = storiesById.get(issue.storyIds[0]);
        const second = storiesById.get(issue.storyIds[1]);

        // Диагностика и чтение хранилища синхронны, но не строим план,
        // если данные неожиданно разошлись.
        if (!first || !second) {
            return createPreview("blocked", diagnostics, []);
        }

        candidatePairs.push({
            storyIds: [first.id, second.id],
            storyTitles: [first.title, second.title],
            linkingEventIds: [...issue.linkingEventIds],
        });
    }

    return createPreview(
        candidatePairs.length > 0 ? "ready" : "no_changes",
        diagnostics,
        candidatePairs,
    );
}

function createPreview(
    status: LifeStoryMergeRepairPreviewStatus,
    diagnostics: LifeStoryDiagnosticsReport,
    candidatePairs: ReadonlyArray<LifeStoryMergeRepairPairPlan>,
): LifeStoryMergeRepairPreview {
    const affectedStoryIds = [...new Set(
        candidatePairs.flatMap((pair) => [...pair.storyIds]),
    )];
    const linkingEventIds = [...new Set(
        candidatePairs.flatMap((pair) => [...pair.linkingEventIds]),
    )];

    return {
        status,
        diagnostics,
        candidatePairs,
        affectedStoryIds,
        linkingEventIds,
        affectedStories: affectedStoryIds.length,
        affectedEvents: linkingEventIds.length,
        manualAndScriptStoriesWillBePreserved: true,
        changesApplied: false,
    };
}

/** Формирует читаемый отчёт по плану объединения без изменения хранилищ. */
export function formatLifeStoryMergeRepairPreview(
    preview: LifeStoryMergeRepairPreview,
): string {
    const lines = [
        "=== ПРЕДВАРИТЕЛЬНЫЙ ПРОСМОТР ОБЪЕДИНЕНИЯ ИСТОРИЙ ОТНОШЕНИЙ ===",
        "",
        `Статус: ${preview.status}`,
        `Историй-кандидатов: ${preview.affectedStories}`,
        `Связывающих событий: ${preview.affectedEvents}`,
        "Рассматриваются только автоматические истории отношений.",
        "Ручные и сюжетные истории будут сохранены.",
        "Изменения не применялись.",
    ];

    for (const pair of preview.candidatePairs) {
        lines.push(
            "",
            `Пара историй: ${pair.storyTitles[0]} (${pair.storyIds[0]}) + ${pair.storyTitles[1]} (${pair.storyIds[1]})`,
            `  Прямые связывающие события: ${pair.linkingEventIds.join(", ")}`,
        );
    }

    if (preview.status === "blocked") {
        lines.push(
            "",
            "Планирование заблокировано: сначала необходимо устранить ошибки целостности.",
        );
    } else if (preview.status === "no_changes") {
        lines.push("", "Кандидатов на объединение не обнаружено.");
    }

    return lines.join("\n");
}
