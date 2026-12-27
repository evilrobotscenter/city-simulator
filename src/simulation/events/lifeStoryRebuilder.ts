import { getAllLifeEvents } from "./lifeEventStore";
import { buildLifeStoriesForEvent } from "./lifeStoryBuilder";

/**
 * Отчёт об инкрементальном восстановлении автоматических жизненных историй.
 *
 * Счётчики storiesCreated и storiesUpdated отражают количество операций
 * создания и обновления историй за проход, а не количество уникальных ID.
 */
export interface LifeStoryRebuildResult {
    mode: "incremental";
    eventsProcessed: number;
    eventsSkipped: number;
    storiesCreated: number;
    storiesUpdated: number;
    eventsThatMergedStories: number;
}

/**
 * Дополняет автоматически формируемые жизненные истории событиями из архива.
 *
 * События обрабатываются в хронологическом порядке; при одинаковом времени
 * сохраняется порядок регистрации в lifeEventStore.
 *
 * Уже отражённые события пропускаются builder-ом без повторного добавления.
 * Ручные и сюжетные истории не изменяются. Ошибка обработки прерывает проход
 * и передаётся вызывающему коду: частичный результат не маскируется.
 *
 * Функция не очищает истории и не удаляет перенаправления ID.
 */
export function rebuildAutomaticLifeStories(): LifeStoryRebuildResult {
    const events = getAllLifeEvents();

    const result: LifeStoryRebuildResult = {
        mode: "incremental",
        eventsProcessed: 0,
        eventsSkipped: 0,
        storiesCreated: 0,
        storiesUpdated: 0,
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
