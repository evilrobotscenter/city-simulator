import type { PerceptionRecord } from "./perceptionRecord";

/**
 * Субъективное понимание NPC собственного восприятия.
 *
 * Одна и та же запись восприятия может получить разные интерпретации
 * у разных персонажей. Интерпретация не устанавливает объективную
 * истинность и не является оценкой достоверности утверждения.
 */
export interface PerceptionInterpretation {
    id: string;
    perceptionId: string;
    characterId: string;
    /** Как персонаж понял или объяснил воспринятое. */
    interpretation: string;
    /** Эмоциональная окраска понимания: -100 — негативная, 100 — позитивная. */
    perceivedValence: number;
    interpretedAtMinute: number;
}

export interface CreatePerceptionInterpretationInput {
    id: string;
    interpretation: string;
    perceivedValence: number;
    interpretedAtMinute: number;
}

/**
 * Создаёт интерпретацию конкретного восприятия.
 * Время интерпретации не может предшествовать самому восприятию.
 */
export function createPerceptionInterpretation(
    perception: PerceptionRecord,
    input: CreatePerceptionInterpretationInput,
): PerceptionInterpretation {
    if (!perception || typeof perception !== "object") {
        throw new Error("Для интерпретации требуется запись восприятия.");
    }
    if (!input || typeof input !== "object") {
        throw new Error("Переданы некорректные данные интерпретации восприятия.");
    }
    if (typeof input.id !== "string" || !input.id.trim()) {
        throw new Error("У интерпретации должен быть непустой ID.");
    }
    if (
        typeof perception.id !== "string" ||
        !perception.id.trim() ||
        typeof perception.observerCharacterId !== "string" ||
        !perception.observerCharacterId.trim()
    ) {
        throw new Error("Запись восприятия содержит некорректные идентификаторы.");
    }
    if (
        typeof input.interpretation !== "string" ||
        !input.interpretation.trim()
    ) {
        throw new Error("Описание интерпретации не может быть пустым.");
    }
    if (
        typeof input.perceivedValence !== "number" ||
        !Number.isFinite(input.perceivedValence) ||
        input.perceivedValence < -100 ||
        input.perceivedValence > 100
    ) {
        throw new Error("Эмоциональная окраска интерпретации должна быть числом от -100 до 100.");
    }
    if (
        !Number.isInteger(input.interpretedAtMinute) ||
        input.interpretedAtMinute < perception.observedAtMinute
    ) {
        throw new Error("Время интерпретации должно быть целым числом не раньше восприятия.");
    }

    return {
        id: input.id.trim(),
        perceptionId: perception.id.trim(),
        characterId: perception.observerCharacterId.trim(),
        interpretation: input.interpretation.trim(),
        perceivedValence: input.perceivedValence,
        interpretedAtMinute: input.interpretedAtMinute,
    };
}
