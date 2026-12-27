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

/**
 * Перенаправления устаревших ID на актуальные истории.
 * Значения могут ссылаться на другие перенаправления: это позволяет
 * объединять истории несколько раз, не теряя самые старые ID.
 */
const lifeStoryIdRedirects = new Map<string, string>();

/**
 * Разрешает цепочку перенаправлений и возвращает актуальный ID.
 * Для обычного ID возвращает исходное значение.
 */
export function resolveLifeStoryId(storyId: string): string {
    let currentId = validateId(storyId, "ID истории");
    const visited = new Set<string>();

    while (lifeStoryIdRedirects.has(currentId)) {
        if (visited.has(currentId)) {
            throw new Error("Обнаружен цикл перенаправлений ID жизненных историй.");
        }

        visited.add(currentId);
        currentId = lifeStoryIdRedirects.get(currentId)!;
    }

    return currentId;
}

/**
 * Регистрирует устаревший ID как перенаправление на существующую историю.
 *
 * Старый ID не должен принадлежать активной истории: перед регистрацией
 * перенаправления вызывающая операция должна перенести необходимые данные
 * в целевую историю и удалить исходную. Целевой ID разрешается до конечного,
 * поэтому допускаются цепочки последовательных объединений.
 */
export function registerLifeStoryIdRedirect(
    oldStoryId: string,
    targetStoryId: string,
): void {
    const oldId = validateId(oldStoryId, "Устаревший ID истории");
    const targetId = validateId(targetStoryId, "Целевой ID истории");

    if (oldId === targetId) {
        throw new Error("Нельзя перенаправить ID истории на самого себя.");
    }

    if (storiesById.has(oldId) || lifeStoryIdRedirects.has(oldId)) {
        throw new Error(`ID истории "${oldId}" уже используется.`);
    }

    const resolvedTargetId = resolveLifeStoryId(targetId);

    if (oldId === resolvedTargetId) {
        throw new Error("Перенаправление создаёт цикл ID жизненных историй.");
    }

    if (!storiesById.has(resolvedTargetId)) {
        throw new Error(
            `Целевая жизненная история с ID "${resolvedTargetId}" не найдена.`,
        );
    }

    lifeStoryIdRedirects.set(oldId, resolvedTargetId);
}

function validateId(value: string, label: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${label} должен быть непустой строкой.`);
    }

    return value.trim();
}

function copyLifeStory(story: LifeStory): LifeStory {
    return {
        ...story,
        ...(story.archive ? { archive: { ...story.archive } } : {}),
        participantIds: [...story.participantIds],
        eventIds: [...story.eventIds],
    };
}

function getRequiredStory(storyId: string): LifeStory {
    const id = resolveLifeStoryId(storyId);
    const story = storiesById.get(id);

    if (!story) {
        throw new Error(`Жизненная история с ID "${id}" не найдена.`);
    }
    if (story.status === "archived") {
        throw new Error(`Архивная история "${id}" доступна только для чтения.`);
    }

    return story;
}
port {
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

/**
 * Перенаправления устаревших ID на актуальные истории.
 * Значения могут ссылаться на другие перенаправления: это позволяет
 * объединять истории несколько раз, не теряя самые старые ID.
 */
const lifeStoryIdRedirects = new Map<string, string>();

/**
 * Разрешает цепочку перенаправлений и возвращает актуальный ID.
 * Для обычного ID возвращает исходное значение.
 */
export function resolveLifeStoryId(storyId: string): string {
    let currentId = validateId(storyId, "ID истории");
    const visited = new Set<string>();

    while (lifeStoryIdRedirects.has(currentId)) {
        if (visited.has(currentId)) {
            throw new Error("Обнаружен цикл перенаправлений ID жизненных историй.");
        }

        visited.add(currentId);
        currentId = lifeStoryIdRedirects.get(currentId)!;
    }

    return currentId;
}

/**
 * Регистрирует устаревший ID как перенаправление на существующую историю.
 *
 * Старый ID не должен принадлежать активной истории: перед регистрацией
 * перенаправления вызывающая операция должна перенести необходимые данные
 * в целевую историю и удалить исходную. Целевой ID разрешается до конечного,
 * поэтому допускаются цепочки последовательных объединений.
 */
export function registerLifeStoryIdRedirect(
    oldStoryId: string,
    targetStoryId: string,
): void {
    const oldId = validateId(oldStoryId, "Устаревший ID истории");
    const targetId = validateId(targetStoryId, "Целевой ID истории");

    if (oldId === targetId) {
        throw new Error("Нельзя перенаправить ID истории на самого себя.");
    }

    if (storiesById.has(oldId) || lifeStoryIdRedirects.has(oldId)) {
        throw new Error(`ID истории "${oldId}" уже используется.`);
    }

    const resolvedTargetId = resolveLifeStoryId(targetId);

    if (oldId === resolvedTargetId) {
        throw new Error("Перенаправление создаёт цикл ID жизненных историй.");
    }

    if (!storiesById.has(resolvedTargetId)) {
        throw new Error(
            `Целевая жизненная история с ID "${resolvedTargetId}" не найдена.`,
        );
    }

    lifeStoryIdRedirects.set(oldId, resolvedTargetId);
}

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
    const id = resolveLifeStoryId(storyId);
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
    const id = resolveLifeStoryId(storyId);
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

/**
 * Архивирует ручную или сюжетную историю без потери её событий и участников.
 * Архивная история остаётся доступной для чтения, но не для изменения.
 */
export function archiveLifeStory(
    storyId: string,
    reason: string,
    archivedAtMinute: number,
): boolean {
    const id = resolveLifeStoryId(storyId);
    const normalizedReason = validateId(reason, "Причина архивации");
    const story = storiesById.get(id);

    if (!story || story.status === "archived") {
        return false;
    }
    if (story.origin === "automatic") {
        throw new Error("Автоматические истории нельзя архивировать вручную: их можно перестроить.");
    }
    if (!Number.isInteger(archivedAtMinute) || archivedAtMinute < 0) {
        throw new Error("Время архивации должно быть целым числом не меньше нуля.");
    }

    storiesById.set(id, {
        ...story,
        status: "archived",
        archive: { reason: normalizedReason, archivedAtMinute },
    });
    return true;
}

/**
 * Удаляет только автоматическую историю, которую можно восстановить из архива событий.
 * Ручные и сюжетные истории необходимо архивировать, а не уничтожать.
 */
export function removeLifeStory(storyId: string): boolean {
    const id = resolveLifeStoryId(storyId);
    const story = storiesById.get(id);

    if (!story) return false;
    if (story.origin !== "automatic") {
        throw new Error("Ручные и сюжетные истории нельзя физически удалять. Используй archiveLifeStory().");
    }

    const removed = storiesById.delete(id);
    if (removed) {
        for (const [oldId, targetId] of lifeStoryIdRedirects) {
            if (resolveLifeStoryId(targetId) === id) {
                lifeStoryIdRedirects.delete(oldId);
            }
        }
    }
    return removed;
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
    const id = resolveLifeStoryId(storyId);
    const normalizedEventId = validateId(eventId, "ID события");
    const story = getRequiredStory(id);

    if (!story.eventIds.includes(normalizedEventId)) {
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
    const id = resolveLifeStoryId(storyId);
    const normalizedParticipantId = validateId(
        participantId,
        "ID участника",
    );
    const story = getRequiredStory(id);

    if (!story.participantIds.includes(normalizedParticipantId)) {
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

/**
 * Атомарно фиксирует объединение двух историй.
 *
 * Вызывается специализированным модулем объединения после всех проверок.
 * Сначала проверяются обе истории и итоговая модель, затем синхронно
 * обновляется основная история, удаляется вторая и регистрируется redirect.
 */
export function applyLifeStoryMerge(
    primaryStoryId: string,
    secondaryStoryId: string,
    mergedStoryInput: LifeStoryInput,
): void {
    const primaryId = validateId(primaryStoryId, "ID основной истории");
    const secondaryId = validateId(secondaryStoryId, "ID объединяемой истории");

    if (primaryId === secondaryId) {
        throw new Error("Нельзя объединить историю саму с собой.");
    }

    const primary = storiesById.get(primaryId);
    const secondary = storiesById.get(secondaryId);

    if (!primary || !secondary) {
        throw new Error("Обе истории должны существовать перед объединением.");
    }

    const mergedStory = createLifeStory(mergedStoryInput);

    if (mergedStory.id !== primaryId) {
        throw new Error("Итоговая история должна сохранить ID основной истории.");
    }

    const expectedParticipants = new Set([
        ...primary.participantIds,
        ...secondary.participantIds,
    ]);
    const expectedEvents = new Set([
        ...primary.eventIds,
        ...secondary.eventIds,
    ]);

    if ([...expectedParticipants].some((id) => !mergedStory.participantIds.includes(id))) {
        throw new Error("Итоговая история должна сохранить всех участников обеих историй.");
    }

    if ([...expectedEvents].some((id) => !mergedStory.eventIds.includes(id))) {
        throw new Error("Итоговая история должна сохранить все события обеих историй.");
    }

    // Все проверки завершены. Ниже — только синхронные операции над Map.
    storiesById.set(primaryId, mergedStory);
    storiesById.delete(secondaryId);
    lifeStoryIdRedirects.set(secondaryId, primaryId);
}

/**
 * Удаляет все автоматические истории и выполняет переданную перестройку.
 *
 * Перед изменениями сохраняется снимок историй и перенаправлений. Если
 * перестройка завершится ошибкой, хранилище полностью восстанавливается.
 * Ручные и сюжетные истории, а также их перенаправления сохраняются.
 */
export function replaceAutomaticLifeStories<T>(
    rebuild: () => T,
): { removedCount: number; result: T } {
    if (typeof rebuild !== "function") {
        throw new Error("Для перестройки автоматических историй нужна функция.");
    }

    const storiesSnapshot = new Map(
        [...storiesById.entries()].map(([id, story]) => [
            id,
            copyLifeStory(story),
        ]),
    );
    const redirectsSnapshot = new Map(lifeStoryIdRedirects);

    const automaticStoryIds = [...storiesById.values()]
        .filter((story) => story.origin === "automatic")
        .map((story) => story.id);

    try {
        for (const storyId of automaticStoryIds) {
            removeLifeStory(storyId);
        }

        const result = rebuild();

        return {
            removedCount: automaticStoryIds.length,
            result,
        };
    } catch (error) {
        storiesById.clear();
        for (const [id, story] of storiesSnapshot) {
            storiesById.set(id, copyLifeStory(story));
        }

        lifeStoryIdRedirects.clear();
        for (const [oldId, targetId] of redirectsSnapshot) {
            lifeStoryIdRedirects.set(oldId, targetId);
        }

        throw error;
    }
}

/**
 * Выполняет синхронную операцию над хранилищем историй как транзакцию.
 *
 * При исключении полностью восстанавливает истории и перенаправления,
 * включая порядок записей. Архив жизненных событий не затрагивается.
 *
 * Callback обязан быть синхронным: асинхронная работа не может быть
 * защищена этим снимком состояния.
 */
export function withLifeStoryStoreTransaction<T>(operation: () => T): T {
    if (typeof operation !== "function") {
        throw new Error("Для транзакции хранилища историй нужна функция.");
    }

    const storiesSnapshot = new Map(
        [...storiesById.entries()].map(([id, story]) => [
            id,
            copyLifeStory(story),
        ]),
    );
    const redirectsSnapshot = new Map(lifeStoryIdRedirects);

    try {
        return operation();
    } catch (error) {
        storiesById.clear();
        for (const [id, story] of storiesSnapshot) {
            storiesById.set(id, copyLifeStory(story));
        }

        lifeStoryIdRedirects.clear();
        for (const [oldId, targetId] of redirectsSnapshot) {
            lifeStoryIdRedirects.set(oldId, targetId);
        }

        throw error;
    }
}

/** Очищает хранилище; предназначено для тестов и сброса симуляции. */
export function resetLifeStoryStore(): void {
    storiesById.clear();
    lifeStoryIdRedirects.clear();
}


/** Возвращает независимую копию всех перенаправлений для диагностики. */
export function getAllLifeStoryIdRedirects(): ReadonlyMap<string, string> {
    return new Map(lifeStoryIdRedirects);
}
