/**
 * Каталог устойчивых психологических особенностей NPC.
 *
 * Особенности описывают характерные внутренние механизмы, способы
 * интерпретации событий и привычные психологические реакции.
 * Это не диагнозы, не архетипы и не готовые сценарии поведения.
 *
 * Наличие особенности не означает, что персонаж всегда действует одинаково:
 * проявление зависит от ситуации, опыта, отношений и текущего состояния.
 *
 * Романтические предпочтения, интимные границы, привычки и временные эмоции
 * находятся в отдельных подсистемах и не входят в этот каталог.
 */

export type PersonalityFeatureCategory =
    | "selfProtection"
    | "attachment"
    | "selfPerception"
    | "emotionalCoping"
    | "interpersonalPatterns"
    | "controlAndSecurity";

export type PersonalityFeatureId =
    | "concealsVulnerability"
    | "emotionalGuardedness"
    | "fearOfLoneliness"
    | "fearOfAbandonment"
    | "seeksReassurance"
    | "selfReliance"
    | "idealizesOthers"
    | "holdsGrudges"
    | "rumination"
    | "emotionalSuppression"
    | "humorAsDefense"
    | "peoplePleasing"
    | "approvalSeeking"
    | "fearOfFailure"
    | "shameSensitivity"
    | "guiltProneness"
    | "needForControl"
    | "suspicionAfterBetrayal"
    | "caretakingTendency"
    | "difficultyAskingForHelp";

export interface PersonalityFeatureDefinition {
    id: PersonalityFeatureId;
    name: string;
    description: string;
    category: PersonalityFeatureCategory;
}

export const PERSONALITY_FEATURE_CATALOG: Readonly<
    Record<PersonalityFeatureId, PersonalityFeatureDefinition>
> = {
    concealsVulnerability: {
        id: "concealsVulnerability",
        name: "Скрывает уязвимость",
        description: "Старается не показывать окружающим страх, боль, растерянность или собственные слабые места, даже когда нуждается в поддержке.",
        category: "selfProtection",
    },
    emotionalGuardedness: {
        id: "emotionalGuardedness",
        name: "Эмоциональная настороженность",
        description: "Неохотно раскрывает личные переживания и постепенно допускает людей к своему внутреннему миру.",
        category: "selfProtection",
    },
    fearOfLoneliness: {
        id: "fearOfLoneliness",
        name: "Страх одиночества",
        description: "Тяжело переносит длительное отсутствие значимого общения и ощущение, что рядом никого нет.",
        category: "attachment",
    },
    fearOfAbandonment: {
        id: "fearOfAbandonment",
        name: "Страх быть оставленным",
        description: "Особенно чувствителен к признакам отдаления, потери привязанности или возможного разрыва значимых отношений.",
        category: "attachment",
    },
    seeksReassurance: {
        id: "seeksReassurance",
        name: "Потребность в подтверждении отношений",
        description: "Чаще других нуждается в словах и поступках, подтверждающих, что отношения и расположение другого человека сохраняются.",
        category: "attachment",
    },
    selfReliance: {
        id: "selfReliance",
        name: "Опора на себя",
        description: "Предпочитает самостоятельно справляться с трудностями и сохранять независимость даже тогда, когда помощь доступна.",
        category: "selfPerception",
    },
    idealizesOthers: {
        id: "idealizesOthers",
        name: "Идеализация людей",
        description: "Склонен приписывать понравившимся или значимым людям больше достоинств и меньше недостатков, чем подтверждают реальные поступки.",
        category: "interpersonalPatterns",
    },
    holdsGrudges: {
        id: "holdsGrudges",
        name: "Долго помнит обиды",
        description: "Продолжает эмоционально возвращаться к причинённой обиде даже после извинений, примирения или изменения обстоятельств.",
        category: "emotionalCoping",
    },
    rumination: {
        id: "rumination",
        name: "Склонность к пережёвыванию мыслей",
        description: "Многократно прокручивает прошлые разговоры, ошибки и тревожные ситуации, пытаясь найти объяснение или другой исход.",
        category: "emotionalCoping",
    },
    emotionalSuppression: {
        id: "emotionalSuppression",
        name: "Подавление эмоций",
        description: "Старается сдерживать или не замечать собственные чувства вместо того, чтобы выражать и осмысливать их.",
        category: "emotionalCoping",
    },
    humorAsDefense: {
        id: "humorAsDefense",
        name: "Юмор как защита",
        description: "Использует шутки, иронию или самоиронию, чтобы справляться с неловкостью, тревогой, болью или напряжением.",
        category: "emotionalCoping",
    },
    peoplePleasing: {
        id: "peoplePleasing",
        name: "Стремление угождать",
        description: "Склонен подстраиваться под ожидания окружающих и соглашаться ради одобрения или сохранения спокойствия.",
        category: "interpersonalPatterns",
    },
    approvalSeeking: {
        id: "approvalSeeking",
        name: "Поиск признания",
        description: "Сильно ориентируется на оценку окружающих и воспринимает похвалу или признание как важное подтверждение собственной значимости.",
        category: "selfPerception",
    },
    fearOfFailure: {
        id: "fearOfFailure",
        name: "Страх неудачи",
        description: "Может избегать сложных задач или откладывать решения из-за опасения ошибиться, потерпеть поражение или разочаровать других.",
        category: "selfPerception",
    },
    shameSensitivity: {
        id: "shameSensitivity",
        name: "Чувствительность к стыду",
        description: "Особенно болезненно переживает ситуации, в которых чувствует себя униженным, разоблачённым или выставленным на посмешище.",
        category: "selfPerception",
    },
    guiltProneness: {
        id: "guiltProneness",
        name: "Склонность к чувству вины",
        description: "Часто берёт на себя ответственность за неблагоприятные события и может винить себя даже за то, что контролировал лишь частично.",
        category: "selfPerception",
    },
    needForControl: {
        id: "needForControl",
        name: "Потребность контролировать ситуацию",
        description: "Чувствует себя спокойнее, когда понимает происходящее, может влиять на ход событий и заранее учитывать возможные последствия.",
        category: "controlAndSecurity",
    },
    suspicionAfterBetrayal: {
        id: "suspicionAfterBetrayal",
        name: "Настороженность после предательства",
        description: "После серьёзного нарушения доверия дольше сохраняет подозрительность и требует больше подтверждений надёжности другого человека.",
        category: "controlAndSecurity",
    },
    caretakingTendency: {
        id: "caretakingTendency",
        name: "Склонность заботиться",
        description: "Часто берёт на себя заботу о благополучии близких и может ставить их потребности выше собственных.",
        category: "interpersonalPatterns",
    },
    difficultyAskingForHelp: {
        id: "difficultyAskingForHelp",
        name: "Трудность просить о помощи",
        description: "Даже при явной необходимости испытывает внутреннее сопротивление, когда нужно обратиться к другим за поддержкой.",
        category: "selfProtection",
    },
};

/** Возвращает описание психологической особенности по ID. */
export function getPersonalityFeatureDefinition(
    featureId: PersonalityFeatureId,
): PersonalityFeatureDefinition {
    if (!Object.prototype.hasOwnProperty.call(PERSONALITY_FEATURE_CATALOG, featureId)) {
        throw new Error(`Неизвестная психологическая особенность: ${String(featureId)}`);
    }

    return PERSONALITY_FEATURE_CATALOG[featureId];
}

/** Возвращает особенности указанной категории в порядке каталога. */
export function getPersonalityFeaturesByCategory(
    category: PersonalityFeatureCategory,
): PersonalityFeatureDefinition[] {
    return Object.values(PERSONALITY_FEATURE_CATALOG).filter(
        (definition) => definition.category === category,
    );
}
