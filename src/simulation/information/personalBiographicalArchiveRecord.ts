/**
 * Краткая биографическая запись о ключевом событии жизни NPC.
 *
 * Архивная запись существует отдельно от подробного личного воспоминания
 * и не зависит от его доступности или сохранности отдельных деталей.
 */
export type PersonalBiographicalArchiveEventType =
    | "birth"
    | "child_birth"
    | "family_formation"
    | "death_of_close_person"
    | "serious_injury"
    | "significant_achievement"
    | "other";

export interface PersonalBiographicalArchiveRecord {
    id: string;
    characterId: string;
    /** ID исходного события; существование события проверяет вызывающая система. */
    sourceEventId: string;
    eventType: PersonalBiographicalArchiveEventType;
    /** Игровое время фактического события. */
    occurredAtMinute: number;
    /** Игровое время внесения события в биографический архив. */
    recordedAtMinute: number;
    /** Краткое биографическое содержание, не подробная реконструкция воспоминания. */
    summary: string;
}

export interface CreatePersonalBiographicalArchiveRecordInput {
    id: string;
    characterId: string;
    sourceEventId: string;
    eventType: PersonalBiographicalArchiveEventType;
    occurredAtMinute: number;
    recordedAtMinute: number;
    summary: string;
}

const PERSONAL_BIOGRAPHICAL_ARCHIVE_EVENT_TYPES: readonly PersonalBiographicalArchiveEventType[] = [
    "birth",
    "child_birth",
    "family_formation",
    "death_of_close_person",
    "serious_injury",
    "significant_achievement",
    "other",
];

/**
 * Создаёт отдельную архивную запись.
 *
 * Функция не решает, достоин ли источник включения в биографию,
 * и не изменяет исходное событие или личное воспоминание.
 */
export function createPersonalBiographicalArchiveRecord(
    input: CreatePersonalBiographicalArchiveRecordInput,
): PersonalBiographicalArchiveRecord {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные биографической архивной записи.");
    }

    const requiredIds: Array<[string, string]> = [
        [input.id, "ID архивной записи"],
        [input.characterId, "ID персонажа"],
        [input.sourceEventId, "ID исходного события"],
    ];
    for (const [value, label] of requiredIds) {
        if (typeof value !== "string" || !value.trim()) {
            throw new Error(`${label} должен быть непустой строкой.`);
        }
    }

    if (!PERSONAL_BIOGRAPHICAL_ARCHIVE_EVENT_TYPES.includes(input.eventType)) {
        throw new Error("Указан неизвестный тип биографического события.");
    }
    if (!Number.isInteger(input.occurredAtMinute) || input.occurredAtMinute < 0) {
        throw new Error("Время исходного события должно быть целым числом не меньше нуля.");
    }
    if (
        !Number.isInteger(input.recordedAtMinute) ||
        input.recordedAtMinute < input.occurredAtMinute
    ) {
        throw new Error("Архивная запись не может быть внесена раньше исходного события.");
    }
    if (typeof input.summary !== "string" || !input.summary.trim()) {
        throw new Error("Содержание биографической записи не может быть пустым.");
    }

    return {
        id: input.id.trim(),
        characterId: input.characterId.trim(),
        sourceEventId: input.sourceEventId.trim(),
        eventType: input.eventType,
        occurredAtMinute: input.occurredAtMinute,
        recordedAtMinute: input.recordedAtMinute,
        summary: input.summary.trim(),
    };
}
