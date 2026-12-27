import { getAllLifeEvents } from "./lifeEventStore";
import { buildLifeStoriesForEvent } from "./lifeStoryBuilder";
import { replaceAutomaticLifeStories } from "./lifeStoryStore";

export type LifeStoryRebuildMode = "incremental" | "replaceGenerated";

/**
 * Отчёт о восстановлении автоматически формируемых жизненных историй.
 *
 * Счётчики storiesCreated и storiesUpdated отражают количество операций
 * создания и обновления историй за проход, а не количество уникальных ID.
 */
export interface LifeStoryRebuildResult {
    mode: LifeStoryRebuildMode;
    eventsProcessed: number;
    eventsSkipped: number;
    storiesCreated: number;
    storiesUpdated: number;
    storiesRemoved: number;
    eventsThatMergedStories: number;
}

export interface LifeStoryRebuildOptions {
    /** По умолчанию используется безопасное инкрементальное дополнение. */
    mode?: LifeStoryRebuildMode;
}

function buildFromArchive(
    mode: LifeStoryRebuildMode,
): LifeStoryRebuildResult {
    const events = getAllLifeEvents().filter((event) => event.status === "active");

    const result: LifeStoryRebuildResult = {
        mode,
        eventsProcessed: 0,
        eventsSkipped: getAllLifeEvents().length - events.length,
        storiesCreated: 0,
        storiesUpdated: 0,
        storiesRemoved: 0,
        eventsThatMergedStories: 0,
    };

    for (const event of events) {
        const buildResult = buildLifeStoriesForEvent(event.id);

        result.eventsProcessed += 1;
        result.storiesCreated += buildResult.createdStoryIds.length;
        result.storiesUpdated += buildResult.updatedStoryIds.length;

        if (buildResult.mergedStoryIds.length > 0) {
            result.eventsThatMergedStories += 1;
        }

        if (
            buildResult.createdStoryIds.length === 0 &&
            buildResult.updatedStoryIds.length === 0
        ) {
            result.eventsSkipped += 1;
        }
    }

    return result;
}

/**
 * Восстанавливает автоматические истории из полного архива событий.
 *
 * incremental дополняет существующие истории без очистки.
 * replaceGenerated удаляет только origin=automatic, очищает перенаправления
 * на удалённые истории и перестраивает их заново. Если перестройка завершится
 * ошибкой, состояние хранилища историй и перенаправлений откатывается.
 *
 * Истории origin=manual и origin=script не изменяются.
 */
export function rebuildAutomaticLifeStories(
    options: LifeStoryRebuildOptions = {},
): LifeStoryRebuildResult {
    const mode = options.mode ?? "incremental";

    if (mode === "incremental") {
        return buildFromArchive(mode);
    }

    if (mode === "replaceGenerated") {
        const replacement = replaceAutomaticLifeStories(() =>
            buildFromArchive(mode),
        );

        return {
            ...replacement.result,
            storiesRemoved: replacement.removedCount,
        };
    }

    throw new Error(`Неизвестный режим восстановления историй: ${String(mode)}.`);
}
