import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import type { PersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import type { PersonalMemoryDetailRecallRecord } from "./personalMemoryDetailRecallRecord";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";
import {
    calculatePersonalMemoryDetailFragmentForgetting,
    type PersonalMemoryDetailFragmentForgettingSettings,
} from "./personalMemoryDetailFragmentForgetting";

/** Настройки вероятности извлечения одного смыслового фрагмента. */
export interface PersonalMemoryDetailFragmentRecallSelectionSettings {
    /** Максимальный шанс извлечь фрагмент при сохранности 100, диапазон 0..100. */
    maximumFragmentRecallChance: number;
}

/** Результат независимой попытки извлечения одного фрагмента. */
export interface PersonalMemoryDetailFragmentRecallSelection {
    fragmentId: string;
    detailRecallRecordId: string;
    recallRecordId: string;
    retentionRecordId: string;
    /** Расчётная сохранность фрагмента непосредственно при извлечении, 0..100. */
    retentionAtRecall: number;
    /** Вероятность успешного извлечения фрагмента, 0..100. */
    recallChance: number;
    wasRecalled: boolean;
}

export interface SelectPersonalMemoryDetailFragmentRecallInput {
    memory: PersonalMemoryRecord;
    detail: PersonalMemoryDetailRecord;
    fragment: PersonalMemoryDetailFragmentRecord;
    recall: PersonalMemoryRecallRecord;
    detailRecall: PersonalMemoryDetailRecallRecord;
    previousRetention: PersonalMemoryDetailFragmentRetentionRecord;
    forgettingSettings: PersonalMemoryDetailFragmentForgettingSettings;
    selectionSettings: PersonalMemoryDetailFragmentRecallSelectionSettings;
    /** Отдельный внешний бросок для этого фрагмента: 0 <= value < 100. */
    recallRoll: number;
}

/**
 * Выполняет независимую вероятностную попытку извлечь один смысловой фрагмент
 * в рамках уже состоявшегося полного или частичного воспроизведения детали.
 *
 * Сохранность пересчитывается на фактическое время извлечения от последнего
 * сохранённого снимка. Невспомненная родительская деталь блокирует попытку.
 * Функция не генерирует текст, не создаёт итоговую запись воспроизведения
 * и не изменяет исходные данные.
 */
export function selectPersonalMemoryDetailFragmentRecall(
    input: SelectPersonalMemoryDetailFragmentRecallInput,
): PersonalMemoryDetailFragmentRecallSelection {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные попытки извлечения фрагмента.");
    }
    if (
        !input.selectionSettings ||
        typeof input.selectionSettings !== "object" ||
        !Number.isFinite(input.selectionSettings.maximumFragmentRecallChance) ||
        input.selectionSettings.maximumFragmentRecallChance < 0 ||
        input.selectionSettings.maximumFragmentRecallChance > 100
    ) {
        throw new Error("Максимальный шанс извлечения фрагмента должен быть числом от 0 до 100.");
    }
    if (
        !Number.isFinite(input.recallRoll) ||
        input.recallRoll < 0 ||
        input.recallRoll >= 100
    ) {
        throw new Error("Бросок извлечения фрагмента должен быть в диапазоне от 0 включительно до 100 не включительно.");
    }

    const {
        memory,
        detail,
        fragment,
        recall,
        detailRecall,
        previousRetention,
    } = input;

    if (
        !recall ||
        typeof recall !== "object" ||
        typeof recall.id !== "string" ||
        !recall.id.trim() ||
        recall.memoryId !== memory?.id ||
        recall.characterId !== memory?.characterId ||
        !Number.isInteger(recall.recalledAtMinute) ||
        recall.recalledAtMinute < 0
    ) {
        throw new Error("Запись извлечения не соответствует воспоминанию или содержит некорректные данные.");
    }
    if (
        !detailRecall ||
        typeof detailRecall !== "object" ||
        typeof detailRecall.id !== "string" ||
        !detailRecall.id.trim() ||
        detailRecall.detailId !== detail?.id ||
        detailRecall.memoryId !== memory?.id ||
        detailRecall.characterId !== memory?.characterId ||
        detailRecall.recallRecordId !== recall.id ||
        detailRecall.recalledAtMinute !== recall.recalledAtMinute ||
        !["recalled", "partially_recalled", "not_recalled"].includes(detailRecall.outcome)
    ) {
        throw new Error("Результат воспроизведения детали не соответствует текущему извлечению.");
    }
    if (detailRecall.outcome === "not_recalled") {
        throw new Error("Нельзя извлекать фрагменты детали, которая не была воспроизведена.");
    }
    if (
        !fragment ||
        typeof fragment !== "object" ||
        typeof fragment.id !== "string" ||
        !fragment.id.trim() ||
        fragment.detailId !== detail.id ||
        fragment.memoryId !== memory.id ||
        fragment.characterId !== memory.characterId
    ) {
        throw new Error("Смысловой фрагмент не принадлежит указанной детали и воспоминанию.");
    }
    if (
        !previousRetention ||
        typeof previousRetention !== "object" ||
        typeof previousRetention.id !== "string" ||
        !previousRetention.id.trim() ||
        previousRetention.fragmentId !== fragment.id ||
        previousRetention.detailId !== detail.id ||
        previousRetention.memoryId !== memory.id ||
        previousRetention.characterId !== memory.characterId ||
        !Number.isInteger(previousRetention.recordedAtMinute) ||
        previousRetention.recordedAtMinute > recall.recalledAtMinute
    ) {
        throw new Error("Снимок сохранности фрагмента недоступен на момент извлечения или не соответствует фрагменту.");
    }

    const forgettingResult = calculatePersonalMemoryDetailFragmentForgetting(
        memory,
        detail,
        fragment,
        previousRetention,
        recall.recalledAtMinute,
        input.forgettingSettings,
    );
    const retentionAtRecall = forgettingResult.retention;
    const recallChance =
        input.selectionSettings.maximumFragmentRecallChance *
        (retentionAtRecall / 100);

    return {
        fragmentId: fragment.id,
        detailRecallRecordId: detailRecall.id,
        recallRecordId: recall.id,
        retentionRecordId: previousRetention.id,
        retentionAtRecall,
        recallChance,
        wasRecalled: input.recallRoll < recallChance,
    };
}
