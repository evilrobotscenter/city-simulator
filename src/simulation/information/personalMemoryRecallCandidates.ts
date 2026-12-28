import type { PersonalMemoryRecord } from "./personalMemoryRecord";
import type { PersonalMemoryAssociationRecord } from "./personalMemoryAssociation";
import type { PersonalMemoryAccessibilityRecord } from "./personalMemoryAccessibilityRecord";

/**
 * Стимул, по которому NPC ищет связанные личные воспоминания.
 */
export interface PersonalMemoryRecallCue {
    cueType: PersonalMemoryAssociationRecord["cueType"];
    cueId: string;
}

/**
 * Кандидат на возможное извлечение.
 *
 * rankingScore — относительный приоритет в диапазоне 0..100,
 * а не вероятность того, что NPC действительно вспомнит событие.
 */
export interface PersonalMemoryRecallCandidate {
    memory: PersonalMemoryRecord;
    association: PersonalMemoryAssociationRecord;
    accessibilityRecord: PersonalMemoryAccessibilityRecord;
    rankingScore: number;
}

export interface FindPersonalMemoryRecallCandidatesInput {
    characterId: string;
    cue: PersonalMemoryRecallCue;
    currentMinute: number;
    memories: readonly PersonalMemoryRecord[];
    associations: readonly PersonalMemoryAssociationRecord[];
    accessibilityRecords: readonly PersonalMemoryAccessibilityRecord[];
}

function validateId(value: string, label: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${label} должен быть непустой строкой.`);
    }
    return value.trim();
}

function validateMinute(value: number, label: string): void {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`${label} должно быть целым числом не меньше нуля.`);
    }
}

function validateAccessibilityRecord(
    record: PersonalMemoryAccessibilityRecord,
): void {
    if (
        !record ||
        typeof record !== "object" ||
        typeof record.id !== "string" ||
        !record.id.trim() ||
        typeof record.memoryId !== "string" ||
        !record.memoryId.trim() ||
        typeof record.characterId !== "string" ||
        !record.characterId.trim() ||
        !Number.isFinite(record.accessibility) ||
        record.accessibility < 0 ||
        record.accessibility > 100 ||
        !Number.isInteger(record.recordedAtMinute) ||
        record.recordedAtMinute < 0
    ) {
        throw new Error("Запись доступности воспоминания содержит некорректные данные.");
    }
}

/**
 * Находит воспоминания NPC, связанные с точным стимулом, и ранжирует их.
 *
 * Для каждого воспоминания используется последняя известная на currentMinute
 * запись доступности. Если такой записи нет, воспоминание не становится
 * кандидатом: неизвестная доступность не считается равной 100.
 *
 * Несколько подходящих ассоциаций одного воспоминания не дублируют кандидата:
 * используется наиболее сильная из доступных на указанное время связей.
 * Функция не выбирает воспоминание, не создаёт факт извлечения и не меняет
 * доступность, ассоциации или исходные записи.
 */
export function findPersonalMemoryRecallCandidates(
    input: FindPersonalMemoryRecallCandidatesInput,
): PersonalMemoryRecallCandidate[] {
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные поиска воспоминаний.");
    }

    const characterId = validateId(input.characterId, "ID NPC");
    validateId(input.cue?.cueId, "ID стимула");
    validateMinute(input.currentMinute, "Текущее время");

    if (
        !Array.isArray(input.memories) ||
        !Array.isArray(input.associations) ||
        !Array.isArray(input.accessibilityRecords)
    ) {
        throw new Error("Для поиска требуются массивы воспоминаний, ассоциаций и доступности.");
    }

    const memoriesById = new Map<string, PersonalMemoryRecord>();
    for (const memory of input.memories) {
        if (
            !memory ||
            typeof memory !== "object" ||
            typeof memory.id !== "string" ||
            !memory.id.trim() ||
            typeof memory.characterId !== "string" ||
            !memory.characterId.trim() ||
            !Number.isInteger(memory.formedAtMinute) ||
            memory.formedAtMinute < 0
        ) {
            throw new Error("Список содержит некорректное личное воспоминание.");
        }
        if (memoriesById.has(memory.id.trim())) {
            throw new Error("Список содержит повторяющийся ID личного воспоминания.");
        }
        memoriesById.set(memory.id.trim(), memory);
    }

    const latestAccessibilityByMemoryId =
        new Map<string, PersonalMemoryAccessibilityRecord>();

    for (const record of input.accessibilityRecords) {
        validateAccessibilityRecord(record);
        if (record.characterId.trim() !== characterId) continue;
        if (record.recordedAtMinute > input.currentMinute) continue;

        const previous = latestAccessibilityByMemoryId.get(record.memoryId.trim());
        if (!previous || record.recordedAtMinute > previous.recordedAtMinute) {
            latestAccessibilityByMemoryId.set(record.memoryId.trim(), record);
        } else if (record.recordedAtMinute === previous.recordedAtMinute) {
            throw new Error(
                "Для одного воспоминания обнаружены несколько записей доступности с одинаковым временем.",
            );
        }
    }

    const bestCandidateByMemoryId = new Map<
        string,
        PersonalMemoryRecallCandidate
    >();

    for (const association of input.associations) {
        if (
            !association ||
            typeof association !== "object" ||
            typeof association.characterId !== "string" ||
            !association.characterId.trim() ||
            association.characterId.trim() !== characterId
        ) {
            continue;
        }

        if (
            association.cueType !== input.cue.cueType ||
            association.cueId !== input.cue.cueId.trim() ||
            !Number.isInteger(association.formedAtMinute) ||
            association.formedAtMinute > input.currentMinute ||
            !Number.isFinite(association.strength) ||
            association.strength < 0 ||
            association.strength > 100 ||
            typeof association.memoryId !== "string" ||
            !association.memoryId.trim()
        ) {
            continue;
        }

        const memory = memoriesById.get(association.memoryId.trim());
        if (
            !memory ||
            memory.characterId.trim() !== characterId ||
            memory.formedAtMinute > input.currentMinute ||
            association.formedAtMinute < memory.formedAtMinute
        ) {
            continue;
        }

        const accessibilityRecord =
            latestAccessibilityByMemoryId.get(memory.id.trim());
        if (!accessibilityRecord || accessibilityRecord.accessibility <= 0) {
            continue;
        }

        if (association.strength <= 0) continue;

        const rankingScore =
            (association.strength * accessibilityRecord.accessibility) / 100;

        const candidate: PersonalMemoryRecallCandidate = {
            memory,
            association,
            accessibilityRecord,
            rankingScore,
        };
        const previous = bestCandidateByMemoryId.get(memory.id.trim());

        if (
            !previous ||
            candidate.rankingScore > previous.rankingScore ||
            (
                candidate.rankingScore === previous.rankingScore &&
                candidate.association.formedAtMinute >
                    previous.association.formedAtMinute
            )
        ) {
            bestCandidateByMemoryId.set(memory.id.trim(), candidate);
        }
    }

    return Array.from(bestCandidateByMemoryId.values()).sort((a, b) => {
        if (b.rankingScore !== a.rankingScore) {
            return b.rankingScore - a.rankingScore;
        }
        if (b.association.strength !== a.association.strength) {
            return b.association.strength - a.association.strength;
        }
        if (
            b.accessibilityRecord.accessibility !==
            a.accessibilityRecord.accessibility
        ) {
            return (
                b.accessibilityRecord.accessibility -
                a.accessibilityRecord.accessibility
            );
        }
        return a.memory.id.localeCompare(b.memory.id);
    });
}
