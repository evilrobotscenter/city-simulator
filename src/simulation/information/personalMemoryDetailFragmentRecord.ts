import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";

/**
 * Семантическая роль фрагмента внутри сохранённой детали воспоминания.
 * Фрагменты не обязаны быть подстроками исходного текста: это отдельные
 * смысловые составляющие, выделенные при формировании памяти.
 */
export type PersonalMemoryDetailFragmentType =
    | "subject"
    | "action"
    | "object"
    | "location"
    | "time"
    | "qualifier"
    | "sequence_step"
    | "exact_wording"
    | "sensory_component"
    | "emotional_component"
    | "other";

/**
 * Атомарный смысловой фрагмент детали воспоминания.
 *
 * Порядок задаёт исходную последовательность фрагментов, но не означает,
 * что NPC обязан воспроизвести их все или сохранить исходную формулировку.
 * Фрагмент — субъективно закодированное содержание, а не объективный факт.
 */
export interface PersonalMemoryDetailFragmentRecord {
    id: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    fragmentType: PersonalMemoryDetailFragmentType;
    content: string;
    /** Позиция фрагмента внутри детали, начиная с нуля. */
    orderIndex: number;
    /** Значимость фрагмента для сохранения, диапазон 0..100. */
    importance: number;
    formedAtMinute: number;
}

export interface CreatePersonalMemoryDetailFragmentInput {
    id: string;
    fragmentType: PersonalMemoryDetailFragmentType;
    content: string;
    orderIndex: number;
    importance: number;
}

const FRAGMENT_TYPES: readonly PersonalMemoryDetailFragmentType[] = [
    "subject",
    "action",
    "object",
    "location",
    "time",
    "qualifier",
    "sequence_step",
    "exact_wording",
    "sensory_component",
    "emotional_component",
    "other",
];

/**
 * Создаёт полный упорядоченный набор фрагментов одной детали.
 *
 * Пакетная фабрика проверяет уникальность ID и позиций, чтобы две смысловые
 * части не получили один идентификатор или один порядковый номер.
 * Разбиение текста на фрагменты выполняет вызывающая система: эта функция
 * не использует эвристическое деление строк и не меняет исходную деталь.
 */
export function createPersonalMemoryDetailFragmentRecords(
    detail: PersonalMemoryDetailRecord,
    inputs: readonly CreatePersonalMemoryDetailFragmentInput[],
): PersonalMemoryDetailFragmentRecord[] {
    if (
        !detail ||
        typeof detail !== "object" ||
        typeof detail.id !== "string" ||
        !detail.id.trim() ||
        typeof detail.memoryId !== "string" ||
        !detail.memoryId.trim() ||
        typeof detail.characterId !== "string" ||
        !detail.characterId.trim() ||
        typeof detail.content !== "string" ||
        !detail.content.trim() ||
        !Number.isInteger(detail.formedAtMinute) ||
        detail.formedAtMinute < 0
    ) {
        throw new Error("Исходная деталь воспоминания содержит некорректные данные.");
    }
    if (!Array.isArray(inputs) || inputs.length === 0) {
        throw new Error("Для детали требуется хотя бы один смысловой фрагмент.");
    }

    const ids = new Set<string>();
    const positions = new Set<number>();

    const records = inputs.map((input) => {
        if (!input || typeof input !== "object") {
            throw new Error("Переданы некорректные данные фрагмента.");
        }
        if (typeof input.id !== "string" || !input.id.trim()) {
            throw new Error("У фрагмента должен быть непустой ID.");
        }
        const id = input.id.trim();
        if (ids.has(id)) {
            throw new Error("ID фрагментов внутри одной детали должны быть уникальными.");
        }
        ids.add(id);

        if (!FRAGMENT_TYPES.includes(input.fragmentType)) {
            throw new Error("Указан неизвестный тип смыслового фрагмента.");
        }
        if (typeof input.content !== "string" || !input.content.trim()) {
            throw new Error("Содержание фрагмента не может быть пустым.");
        }
        if (!Number.isInteger(input.orderIndex) || input.orderIndex < 0) {
            throw new Error("Позиция фрагмента должна быть целым числом не меньше нуля.");
        }
        if (positions.has(input.orderIndex)) {
            throw new Error("Позиции фрагментов внутри одной детали должны быть уникальными.");
        }
        positions.add(input.orderIndex);

        if (
            !Number.isFinite(input.importance) ||
            input.importance < 0 ||
            input.importance > 100
        ) {
            throw new Error("Важность фрагмента должна быть числом от 0 до 100.");
        }

        return {
            id,
            detailId: detail.id.trim(),
            memoryId: detail.memoryId.trim(),
            characterId: detail.characterId.trim(),
            fragmentType: input.fragmentType,
            content: input.content.trim(),
            orderIndex: input.orderIndex,
            importance: input.importance,
            formedAtMinute: detail.formedAtMinute,
        };
    });

    return records.sort((a, b) => a.orderIndex - b.orderIndex);
}
