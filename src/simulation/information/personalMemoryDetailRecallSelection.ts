import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryDetailRetentionRecord } from "./personalMemoryDetailRetentionRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";
import {
    calculatePersonalMemoryDetailForgetting,
    type PersonalMemoryDetailForgettingSettings,
} from "./personalMemoryDetailForgetting";

/**
 * Настройки вероятности воспроизведения одной детали после того,
 * как NPC уже извлёк целое воспоминание.
 */
export interface PersonalMemoryDetailRecallSelectionSettings {
    /** Максимальный шанс вспомнить деталь при сохранности 100, диапазон 0..100. */
    maximumDetailRecallChance: number;
}

/**
 * Результат независимой попытки воспроизведения одной детали.
 * Не создаёт запись воспроизведения и не генерирует её содержание.
 */
export interface PersonalMemoryDetailRecallSelection {
    detailId: string;
    recallRecordId: string;
    retentionRecordId: string;
    /** Расчётная сохранность непосредственно в момент извлечения, 0..100. */
    retentionAtRecall: number;
    /** Вероятность успешного извлечения этой детали, 0..100. */
    recallChance: number;
    wasRecalled: boolean;
}

export interface SelectPersonalMemoryDetailRecallInput {
    memory: PersonalMemoryRecord;
    detail: PersonalMemoryDetailRecord;
    recall: PersonalMemoryRecallRecord;
    previousRetention: PersonalMemoryDetailRetentionRecord;
    forgettingSettings: PersonalMemoryDetailForgettingSettings;
    selectionSettings: PersonalMemoryDetailRecallSelectionSettings;
    /** Отдельный случайный бросок для этой детали: 0 <= value < 100. */
    recallRoll: number;
}

/**
 * Рассчитывает актуальную сохранность детали на момент извлечения,
 * затем выполняет отдельную вероятностную попытку её воспроизведения.
 *
 * Вероятность линейно зависит от расчётной сохранности:
 * maximumDetailRecallChance * retentionAtRecall / 100.
 *
 * Случайный бросок передаётся вызывающей системой. Для каждой детали
 * следует использовать отдельный бросок, чтобы не связывать результаты
 * воспроизведения разных подробностей одним случайным значением.
 *
 * Функция не создаёт запись воспроизведения, не генерирует текст,
 * не определяет полноту воспоминания и не меняет исходные данные.
 */
export function selectPersonalMemoryDetailRecall(
    input: SelectPersonalMemoryDetailRecallInput,
): PersonalMemoryDetailRecallSelection {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные попытки воспроизведения детали.");
    }
    if (
        !input.selectionSettings ||
        typeof input.selectionSettings !== "object" ||
        !Number.isFinite(input.selectionSettings.maximumDetailRecallChance) ||
        input.selectionSettings.maximumDetailRecallChance < 0 ||
        input.selectionSettings.maximumDetailRecallChance > 100
    ) {
        throw new Error("Максимальный шанс воспроизведения детали должен быть числом от 0 до 100.");
    }
    if (
        !Number.isFinite(input.recallRoll) ||
        input.recallRoll < 0 ||
        input.recallRoll >= 100
    ) {
        throw new Error("Бросок воспроизведения детали должен быть в диапазоне от 0 включительно до 100 не включительно.");
    }

    const { memory, detail, recall, previousRetention } = input;
    if (
        !recall ||
        typeof recall !== "object" ||
        typeof recall.id !== "string" ||
        !recall.id.trim() ||
        !Number.isInteger(recall.recalledAtMinute) ||
        recall.recalledAtMinute < 0
    ) {
        throw new Error("Запись извлечения воспоминания содержит некорректные данные.");
    }

    const forgettingResult = calculatePersonalMemoryDetailForgetting(
        memory,
        detail,
        previousRetention,
        recall.recalledAtMinute,
        input.forgettingSettings,
    );
    if (
        recall.memoryId !== memory.id ||
        recall.characterId !== memory.characterId
    ) {
        throw new Error("Запись извлечения не принадлежит указанному воспоминанию.");
    }

    const retentionAtRecall = forgettingResult.retention;
    const recallChance =
        input.selectionSettings.maximumDetailRecallChance *
        (retentionAtRecall / 100);

    return {
        detailId: detail.id,
        recallRecordId: recall.id,
        retentionRecordId: previousRetention.id,
        retentionAtRecall,
        recallChance,
        wasRecalled: input.recallRoll < recallChance,
    };
}
