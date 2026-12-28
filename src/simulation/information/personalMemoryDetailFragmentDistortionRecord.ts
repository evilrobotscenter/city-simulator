import type { PersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";

/**
 * Тип субъективного изменения уже реконструированного фрагмента.
 *
 * Тип фиксирует характер процесса со слов вызывающей системы, но сам по себе
 * не доказывает, что результат объективно неверен.
 */
export type PersonalMemoryDetailFragmentDistortionType =
    | "substitution"
    | "misattribution"
    | "sequence_confusion"
    | "intrusion"
    | "other";

/** Обстоятельство, при котором возникло или было замечено искажение. */
export type PersonalMemoryDetailFragmentDistortionTrigger =
    | "spontaneous_recall"
    | "association"
    | "repeated_recall"
    | "external_suggestion"
    | "retelling"
    | "other";

/**
 * Неизменяемая запись очередной версии субъективно искажённого фрагмента.
 *
 * Первая запись ссылается на исходную реконструкцию. Последующие записи
 * образуют цепочку через previousDistortionRecordId. Исходная реконструкция
 * и предыдущие версии не перезаписываются.
 */
export interface PersonalMemoryDetailFragmentDistortionRecord {
    id: string;
    reconstructionRecordId: string;
    previousDistortionRecordId?: string;
    fragmentRecallRecordId: string;
    fragmentId: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    distortionType: PersonalMemoryDetailFragmentDistortionType;
    trigger: PersonalMemoryDetailFragmentDistortionTrigger;
    /** Новое субъективное содержание после изменения. */
    distortedContent: string;
    /** Уверенность NPC именно в этой версии содержания, диапазон 0..100. */
    confidence: number;
    distortedAtMinute: number;
}

export interface CreatePersonalMemoryDetailFragmentDistortionRecordInput {
    id: string;
    distortionType: PersonalMemoryDetailFragmentDistortionType;
    trigger: PersonalMemoryDetailFragmentDistortionTrigger;
    distortedContent: string;
    confidence: number;
    distortedAtMinute: number;
}

const DISTORTION_TYPES: readonly PersonalMemoryDetailFragmentDistortionType[] = [
    "substitution",
    "misattribution",
    "sequence_confusion",
    "intrusion",
    "other",
];

const DISTORTION_TRIGGERS: readonly PersonalMemoryDetailFragmentDistortionTrigger[] = [
    "spontaneous_recall",
    "association",
    "repeated_recall",
    "external_suggestion",
    "retelling",
    "other",
];

/**
 * Фиксирует новую субъективную версию успешно реконструированного фрагмента.
 *
 * Функция не определяет, произошло ли искажение объективно, не сравнивает
 * результат с исходным fragment.content и не генерирует содержание.
 * Изменённый текст и классификацию передаёт вызывающая система.
 */
export function createPersonalMemoryDetailFragmentDistortionRecord(
    reconstruction: PersonalMemoryDetailFragmentReconstructionRecord,
    input: CreatePersonalMemoryDetailFragmentDistortionRecordInput,
    previousDistortion?: PersonalMemoryDetailFragmentDistortionRecord,
): PersonalMemoryDetailFragmentDistortionRecord {
    if (
        !reconstruction ||
        typeof reconstruction !== "object" ||
        typeof reconstruction.id !== "string" ||
        !reconstruction.id.trim() ||
        typeof reconstruction.fragmentRecallRecordId !== "string" ||
        !reconstruction.fragmentRecallRecordId.trim() ||
        typeof reconstruction.fragmentId !== "string" ||
        !reconstruction.fragmentId.trim() ||
        typeof reconstruction.detailId !== "string" ||
        !reconstruction.detailId.trim() ||
        typeof reconstruction.memoryId !== "string" ||
        !reconstruction.memoryId.trim() ||
        typeof reconstruction.characterId !== "string" ||
        !reconstruction.characterId.trim() ||
        typeof reconstruction.reconstructedContent !== "string" ||
        !reconstruction.reconstructedContent.trim() ||
        !Number.isFinite(reconstruction.reconstructionCompleteness) ||
        reconstruction.reconstructionCompleteness <= 0 ||
        reconstruction.reconstructionCompleteness > 100 ||
        !Number.isFinite(reconstruction.confidence) ||
        reconstruction.confidence < 0 ||
        reconstruction.confidence > 100 ||
        !Number.isInteger(reconstruction.reconstructedAtMinute) ||
        reconstruction.reconstructedAtMinute < 0
    ) {
        throw new Error("Исходная реконструкция фрагмента содержит некорректные данные.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные искажения фрагмента.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У записи искажения должен быть непустой ID.");
    }
    if (!DISTORTION_TYPES.includes(input.distortionType)) {
        throw new Error("Указан неизвестный тип искажения фрагмента.");
    }
    if (!DISTORTION_TRIGGERS.includes(input.trigger)) {
        throw new Error("Указан неизвестный повод возникновения искажения.");
    }
    if (typeof input.distortedContent !== "string" || !input.distortedContent.trim()) {
        throw new Error("Новое субъективное содержание не может быть пустым.");
    }
    if (
        input.distortedContent.trim() ===
        (previousDistortion?.distortedContent ?? reconstruction.reconstructedContent).trim()
    ) {
        throw new Error("Искажение должно создавать новую версию содержания, отличную от предыдущей.");
    }
    if (
        !Number.isFinite(input.confidence) ||
        input.confidence < 0 ||
        input.confidence > 100
    ) {
        throw new Error("Уверенность NPC должна быть числом от 0 до 100.");
    }
    if (
        !Number.isInteger(input.distortedAtMinute) ||
        input.distortedAtMinute < reconstruction.reconstructedAtMinute
    ) {
        throw new Error("Искажение не может произойти раньше исходной реконструкции.");
    }

    if (input.id.trim() === reconstruction.id.trim()) {
        throw new Error("ID записи искажения должен отличаться от ID исходной реконструкции.");
    }

    if (previousDistortion !== undefined) {
        if (
            !previousDistortion ||
            typeof previousDistortion !== "object" ||
            typeof previousDistortion.id !== "string" ||
            !previousDistortion.id.trim() ||
            previousDistortion.reconstructionRecordId !== reconstruction.id ||
            previousDistortion.fragmentRecallRecordId !== reconstruction.fragmentRecallRecordId ||
            previousDistortion.fragmentId !== reconstruction.fragmentId ||
            previousDistortion.detailId !== reconstruction.detailId ||
            previousDistortion.memoryId !== reconstruction.memoryId ||
            previousDistortion.characterId !== reconstruction.characterId ||
            !DISTORTION_TYPES.includes(previousDistortion.distortionType) ||
            !DISTORTION_TRIGGERS.includes(previousDistortion.trigger) ||
            typeof previousDistortion.distortedContent !== "string" ||
            !previousDistortion.distortedContent.trim() ||
            !Number.isFinite(previousDistortion.confidence) ||
            previousDistortion.confidence < 0 ||
            previousDistortion.confidence > 100 ||
            !Number.isInteger(previousDistortion.distortedAtMinute) ||
            previousDistortion.distortedAtMinute < reconstruction.reconstructedAtMinute ||
            input.distortedAtMinute < previousDistortion.distortedAtMinute
        ) {
            throw new Error("Предыдущая версия искажения не принадлежит этой реконструкции или нарушена хронология.");
        }
        if (input.id.trim() === previousDistortion.id) {
            throw new Error("ID новой записи искажения должен отличаться от предыдущей версии.");
        }
    }

    return {
        id: input.id.trim(),
        reconstructionRecordId: reconstruction.id.trim(),
        ...(previousDistortion === undefined
            ? {}
            : { previousDistortionRecordId: previousDistortion.id.trim() }),
        fragmentRecallRecordId: reconstruction.fragmentRecallRecordId.trim(),
        fragmentId: reconstruction.fragmentId.trim(),
        detailId: reconstruction.detailId.trim(),
        memoryId: reconstruction.memoryId.trim(),
        characterId: reconstruction.characterId.trim(),
        distortionType: input.distortionType,
        trigger: input.trigger,
        distortedContent: input.distortedContent.trim(),
        confidence: input.confidence,
        distortedAtMinute: input.distortedAtMinute,
    };
}
