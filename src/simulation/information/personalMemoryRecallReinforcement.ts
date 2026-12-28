import type { PersonalMemoryRecord } from "./personalMemoryRecord";
import type { PersonalMemoryRecallRecord } from "./personalMemoryRecallRecord";
import {
    revisePersonalMemoryAccessibilityRecord,
    type PersonalMemoryAccessibilityRecord,
} from "./personalMemoryAccessibilityRecord";

/**
 * Настройки укрепления доступности после фактического извлечения.
 * Размер прибавки задаётся конфигурацией и не является универсальным значением.
 */
export interface PersonalMemoryRecallReinforcementSettings {
    /** Прибавка к доступности после одного фактического извлечения. */
    accessibilityIncrease: number;
}

/**
 * Создаёт новую запись доступности после фактического извлечения воспоминания.
 *
 * Возвращает null, если доступность уже максимальна и извлечение не может
 * её повысить. Повод или ассоциация без записи фактического извлечения
 * не могут вызвать укрепление.
 *
 * Функция не меняет воспоминание и запись извлечения и не восстанавливает
 * забытые подробности. Сохранение новой записи остаётся ответственностью
 * вызывающей системы.
 */
export function createPersonalMemoryRecallReinforcementRecord(
    memory: PersonalMemoryRecord,
    previous: PersonalMemoryAccessibilityRecord,
    recall: PersonalMemoryRecallRecord,
    settings: PersonalMemoryRecallReinforcementSettings,
    newRecordId: string,
): PersonalMemoryAccessibilityRecord | null {
    if (
        !memory ||
        typeof memory !== "object" ||
        typeof memory.id !== "string" ||
        !memory.id.trim() ||
        typeof memory.characterId !== "string" ||
        !memory.characterId.trim()
    ) {
        throw new Error("Для укрепления требуется корректное личное воспоминание.");
    }
    if (!previous || typeof previous !== "object") {
        throw new Error("Для укрепления требуется предыдущая запись доступности.");
    }
    if (
        !recall ||
        typeof recall !== "object" ||
        typeof recall.id !== "string" ||
        !recall.id.trim() ||
        recall.memoryId !== memory.id ||
        recall.characterId !== memory.characterId ||
        !Number.isInteger(recall.recalledAtMinute) ||
        recall.recalledAtMinute < memory.formedAtMinute
    ) {
        throw new Error("Запись фактического извлечения не соответствует воспоминанию.");
    }
    if (
        !Number.isInteger(previous.recordedAtMinute) ||
        recall.recalledAtMinute < previous.recordedAtMinute
    ) {
        throw new Error("Время извлечения не может быть раньше последней записи доступности.");
    }
    if (
        !settings ||
        typeof settings !== "object" ||
        !Number.isFinite(settings.accessibilityIncrease) ||
        settings.accessibilityIncrease <= 0 ||
        settings.accessibilityIncrease > 100
    ) {
        throw new Error("Прибавка доступности должна быть больше 0 и не превышать 100.");
    }
    if (typeof newRecordId !== "string" || !newRecordId.trim()) {
        throw new Error("Для новой записи укрепления требуется непустой ID.");
    }

    const next = revisePersonalMemoryAccessibilityRecord(memory, previous, {
        id: newRecordId,
        accessibilityChange: settings.accessibilityIncrease,
        recordedAtMinute: recall.recalledAtMinute,
        changeReason: "recall",
    });

    return next.appliedChange === 0 ? null : next;
}
