/**
 * Каталог устойчивых индивидуальных параметров реакции NPC на жизненные события.
 *
 * Эти параметры описывают не текущую эмоцию и не черту характера вообще,
 * а типичные особенности обработки значимых событий. Они не заменяют
 * эмоциональную реактивность, стрессоустойчивость или психологические особенности.
 */

export type PersonalityEventResponseParameterId =
    | "eventEmotionalSensitivity"
    | "unexpectedEventSensitivity"
    | "relationshipEventSensitivity"
    | "pastExperienceResonance"
    | "negativeExperiencePersistence"
    | "emotionalRecoveryCapacity";

export interface PersonalityEventResponseParameterDefinition {
    id: PersonalityEventResponseParameterId;
    name: string;
    description: string;
    lowPole: string;
    highPole: string;
}

export const PERSONALITY_EVENT_RESPONSE_CATALOG: Readonly<
    Record<
        PersonalityEventResponseParameterId,
        PersonalityEventResponseParameterDefinition
    >
> = {
    eventEmotionalSensitivity: {
        id: "eventEmotionalSensitivity",
        name: "Эмоциональная чувствительность к событиям",
        description: "Насколько сильно значимые жизненные события обычно затрагивают персонажа.",
        lowPole: "обычно переживает события сдержанно",
        highPole: "сильно эмоционально реагирует на значимые события",
    },
    unexpectedEventSensitivity: {
        id: "unexpectedEventSensitivity",
        name: "Чувствительность к неожиданности",
        description: "Насколько неожиданность события усиливает реакцию персонажа.",
        lowPole: "неожиданность редко усиливает реакцию",
        highPole: "внезапность заметно усиливает реакцию",
    },
    relationshipEventSensitivity: {
        id: "relationshipEventSensitivity",
        name: "Чувствительность к событиям в отношениях",
        description: "Насколько сильно события, затрагивающие значимых людей и отношения, влияют на персонажа.",
        lowPole: "события в отношениях обычно переживаются сдержанно",
        highPole: "события в отношениях глубоко затрагивают персонажа",
    },
    pastExperienceResonance: {
        id: "pastExperienceResonance",
        name: "Резонанс прошлого опыта",
        description: "Насколько прошлый опыт усиливает или окрашивает восприятие похожих событий.",
        lowPole: "прошлый опыт слабо влияет на реакцию на новые события",
        highPole: "похожие события сильно затрагивают из-за прошлого опыта",
    },
    negativeExperiencePersistence: {
        id: "negativeExperiencePersistence",
        name: "Длительность последствий негативного опыта",
        description: "Насколько долго негативные события обычно сохраняют психологическое влияние.",
        lowPole: "негативное влияние обычно ослабевает сравнительно быстро",
        highPole: "негативное влияние может сохраняться долго",
    },
    emotionalRecoveryCapacity: {
        id: "emotionalRecoveryCapacity",
        name: "Способность восстанавливаться после потрясений",
        description: "Насколько легко персонаж обычно возвращается к привычному эмоциональному равновесию после тяжёлых событий.",
        lowPole: "восстановление обычно даётся трудно",
        highPole: "обычно способен сравнительно быстро восстановиться",
    },
};

/** Возвращает описание параметра индивидуальной реакции на события. */
export function getPersonalityEventResponseParameterDefinition(
    parameterId: PersonalityEventResponseParameterId,
): PersonalityEventResponseParameterDefinition {
    if (!Object.prototype.hasOwnProperty.call(PERSONALITY_EVENT_RESPONSE_CATALOG, parameterId)) {
        throw new Error("Неизвестный параметр реакции на жизненные события: " + String(parameterId) + ".");
    }

    return PERSONALITY_EVENT_RESPONSE_CATALOG[parameterId];
}

/** Возвращает все параметры каталога в стабильном порядке. */
export function getPersonalityEventResponseParameters(): PersonalityEventResponseParameterDefinition[] {
    return Object.values(PERSONALITY_EVENT_RESPONSE_CATALOG).map(
        (definition) => ({ ...definition }),
    );
}
