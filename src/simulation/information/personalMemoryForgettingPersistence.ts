import type { PersonalMemoryRecord } from "./personalMemoryRecord";
import {
    revisePersonalMemoryAccessibilityRecord,
    type PersonalMemoryAccessibilityRecord,
} from "./personalMemoryAccessibilityRecord";
import {
    calculatePersonalMemoryForgetting,
    type PersonalMemoryForgettingSettings,
} from "./personalMemoryForgetting";

/**
 * Политика фиксации естественного забывания.
 * Порог задаётся конфигурацией и не является универсальным игровым значением.
 */
export interface PersonalMemoryForgettingPersistenceSettings {
    /** Минимальное абсолютное изменение доступности для новой исторической записи. */
    minimumAccessibilityChange: number;
}

/**
 * Рассчитывает естественное забывание и создаёт новую запись истории,
 * только если изменение достигло настроенного порога.
 *
 * Возвращает null, если изменение слишком мало. В этом случае вызывающая
 * система сохраняет прежнюю запись и при следующем расчёте снова считает
 * от неё до актуального игрового времени.
 *
 * Функция не записывает данные в хранилище: полученную запись должна
 * сохранить вызывающая система. Исходные записи остаются неизменными.
 */
export function createPersonalMemoryForgettingRecord(
    memory: PersonalMemoryRecord,
    previous: PersonalMemoryAccessibilityRecord,
    currentMinute: number,
    forgettingSettings: PersonalMemoryForgettingSettings,
    persistenceSettings: PersonalMemoryForgettingPersistenceSettings,
    newRecordId: string,
): PersonalMemoryAccessibilityRecord | null {
    if (
        !persistenceSettings ||
        typeof persistenceSettings !== "object" ||
        !Number.isFinite(persistenceSettings.minimumAccessibilityChange) ||
        persistenceSettings.minimumAccessibilityChange <= 0 ||
        persistenceSettings.minimumAccessibilityChange > 100
    ) {
        throw new Error("Порог фиксации забывания должен быть больше 0 и не превышать 100.");
    }
    if (typeof newRecordId !== "string" || !newRecordId.trim()) {
        throw new Error("Для новой записи забывания требуется непустой ID.");
    }

    const result = calculatePersonalMemoryForgetting(
        memory,
        previous,
        currentMinute,
        forgettingSettings,
    );
    const accessibilityChange = result.accessibility - previous.accessibility;

    if (
        Math.abs(accessibilityChange) <
        persistenceSettings.minimumAccessibilityChange
    ) {
        return null;
    }

    return revisePersonalMemoryAccessibilityRecord(memory, previous, {
        id: newRecordId,
        accessibilityChange,
        recordedAtMinute: currentMinute,
        changeReason: "forgetting",
    });
}
