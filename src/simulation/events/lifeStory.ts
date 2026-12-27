/**
 * Связная история из нескольких значимых жизненных событий.
 *
 * eventIds задаются в хронологическом порядке: от самого раннего события
 * к самому позднему. Проверка существования событий и соответствия их
 * участников истории относится к будущему уровню хранилища историй.
 *
 * origin позволяет отличать истории, созданные вручную, автоматически
 * симуляцией или сюжетными сценариями.
 */
export type LifeStoryOrigin = "manual" | "automatic" | "script";

export type LifeStoryStatus = "active" | "archived";

export interface LifeStoryArchive {
    reason: string;
    archivedAtMinute: number;
}

export interface LifeStory {
    id: string;
    status: LifeStoryStatus;
    archive?: LifeStoryArchive;
    title: string;
    description: string;
    participantIds: ReadonlyArray<string>;
    eventIds: ReadonlyArray<string>;
    origin: LifeStoryOrigin;
}

/** Входные данные для создания жизненной истории. */
export interface LifeStoryInput {
    id: string;
    title: string;
    description: string;
    participantIds: readonly string[];
    eventIds: readonly string[];
    /** Если не задано, история считается созданной вручную. */
    origin?: LifeStoryOrigin;
}

function normalizeRequiredString(value: string, label: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${label} должен быть непустой строкой.`);
    }

    return value.trim();
}

function normalizeUniqueIds(
    values: readonly string[],
    label: string,
): string[] {
    if (!Array.isArray(values) || values.length === 0) {
        throw new Error(`${label} должен содержать хотя бы один ID.`);
    }

    const normalized = values.map((value) =>
        normalizeRequiredString(value, `ID элемента в поле "${label}"`),
    );

    if (new Set(normalized).size !== normalized.length) {
        throw new Error(`${label} не должен содержать повторяющиеся ID.`);
    }

    return normalized;
}

/**
 * Проверяет данные и создаёт независимую модель жизненной истории.
 *
 * Функция не проверяет наличие событий в общем хранилище, не создаёт
 * события и не меняет состояние мира.
 */
export function createLifeStory(input: LifeStoryInput): LifeStory {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные жизненной истории.");
    }

    const origin = input.origin ?? "manual";
    if (origin !== "manual" && origin !== "automatic" && origin !== "script") {
        throw new Error("Некорректное происхождение жизненной истории.");
    }

    return {
        id: normalizeRequiredString(input.id, "ID жизненной истории"),
        status: "active",
        title: normalizeRequiredString(input.title, "Название жизненной истории"),
        description: normalizeRequiredString(
            input.description,
            "Описание жизненной истории",
        ),
        participantIds: normalizeUniqueIds(
            input.participantIds,
            "Список участников истории",
        ),
        eventIds: normalizeUniqueIds(
            input.eventIds,
            "Список событий истории",
        ),
        origin,
    };
}
