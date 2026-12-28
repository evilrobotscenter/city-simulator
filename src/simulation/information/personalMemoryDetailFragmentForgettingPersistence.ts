import type { PersonalMemoryDetailFragmentRecord } from "./personalMemoryDetailFragmentRecord";
import {
    revisePersonalMemoryDetailFragmentRetentionRecord,
    type PersonalMemoryDetailFragmentRetentionRecord,
} from "./personalMemoryDetailFragmentRetentionRecord";
import {
    calculatePersonalMemoryDetailFragmentForgetting,
    type PersonalMemoryDetailFragmentForgettingSettings,
} from "./personalMemoryDetailFragmentForgetting";
import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/** Порог фиксации заметного изменения сохранности отдельного фрагмента. */
export interface PersonalMemoryDetailFragmentForgettingPersistenceSettings {
    minimumRetentionChange: number;
}

/**
 * Рассчитывает естественное забывание от последнего сохранённого снимка.
 * Возвращает новую запись только при достижении порога; иначе — null.
 * Несохранённые промежуточные значения не накапливаются.
 */
export function createPersonalMemoryDetailFragmentForgettingRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    fragment: PersonalMemoryDetailFragmentRecord,
    previous: PersonalMemoryDetailFragmentRetentionRecord,
    currentMinute: number,
    forgettingSettings: PersonalMemoryDetailFragmentForgettingSettings,
    persistenceSettings: PersonalMemoryDetailFragmentForgettingPersistenceSettings,
    newRecordId: string,
): PersonalMemoryDetailFragmentRetentionRecord | null {
    if (
        !persistenceSettings ||
        typeof persistenceSettings !== "object" ||
        !Number.isFinite(persistenceSettings.minimumRetentionChange) ||
        persistenceSettings.minimumRetentionChange <= 0 ||
        persistenceSettings.minimumRetentionChange > 100
    ) {
        throw new Error("Порог фиксации забывания фрагмента должен быть больше 0 и не превышать 100.");
    }
    if (typeof newRecordId !== "string" || !newRecordId.trim()) {
        throw new Error("Для новой записи забывания фрагмента требуется непустой ID.");
    }

    const result = calculatePersonalMemoryDetailFragmentForgetting(
        memory,
        detail,
        fragment,
        previous,
        currentMinute,
        forgettingSettings,
    );
    const retentionChange = result.retention - previous.retention;

    if (Math.abs(retentionChange) < persistenceSettings.minimumRetentionChange) {
        return null;
    }

    return revisePersonalMemoryDetailFragmentRetentionRecord(
        memory,
        detail,
        fragment,
        previous,
        {
            id: newRecordId,
            retentionChange,
            recordedAtMinute: currentMinute,
            changeReason: "forgetting",
        },
    );
}
