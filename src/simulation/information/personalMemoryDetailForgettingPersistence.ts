import type { PersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import {
    revisePersonalMemoryDetailRetentionRecord,
    type PersonalMemoryDetailRetentionRecord,
} from "./personalMemoryDetailRetentionRecord";
import {
    calculatePersonalMemoryDetailForgetting,
    type PersonalMemoryDetailForgettingSettings,
} from "./personalMemoryDetailForgetting";
import type { PersonalMemoryRecord } from "./personalMemoryRecord";

/** Порог фиксации заметного изменения сохранности отдельной детали. */
export interface PersonalMemoryDetailForgettingPersistenceSettings {
    minimumRetentionChange: number;
}

/**
 * Рассчитывает забывание детали и создаёт историческую запись, только если
 * абсолютное изменение достигло настроенного порога.
 *
 * Если порог не достигнут, вызывающая система сохраняет предыдущую запись.
 * Следующий расчёт снова выполняется от неё до актуального времени — без
 * накопления несохранённых промежуточных значений.
 */
export function createPersonalMemoryDetailForgettingRecord(
    memory: PersonalMemoryRecord,
    detail: PersonalMemoryDetailRecord,
    previous: PersonalMemoryDetailRetentionRecord,
    currentMinute: number,
    forgettingSettings: PersonalMemoryDetailForgettingSettings,
    persistenceSettings: PersonalMemoryDetailForgettingPersistenceSettings,
    newRecordId: string,
): PersonalMemoryDetailRetentionRecord | null {
    if (
        !persistenceSettings ||
        typeof persistenceSettings !== "object" ||
        !Number.isFinite(persistenceSettings.minimumRetentionChange) ||
        persistenceSettings.minimumRetentionChange <= 0 ||
        persistenceSettings.minimumRetentionChange > 100
    ) {
        throw new Error("Порог фиксации забывания детали должен быть больше 0 и не превышать 100.");
    }
    if (typeof newRecordId !== "string" || !newRecordId.trim()) {
        throw new Error("Для новой записи забывания детали требуется непустой ID.");
    }

    const result = calculatePersonalMemoryDetailForgetting(
        memory,
        detail,
        previous,
        currentMinute,
        forgettingSettings,
    );
    const retentionChange = result.retention - previous.retention;

    if (Math.abs(retentionChange) < persistenceSettings.minimumRetentionChange) {
        return null;
    }

    return revisePersonalMemoryDetailRetentionRecord(memory, detail, previous, {
        id: newRecordId,
        retentionChange,
        recordedAtMinute: currentMinute,
        changeReason: "forgetting",
    });
}
