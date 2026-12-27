import {
    createPersonalityFeatureEventRuleSet,
    getPersonalityFeatureEventRules,
    type PersonalityFeatureEventRule,
    type PersonalityFeatureEventRuleSet,
} from "./personalityFeatureEventRules";
import type { LifeEventType } from "../events/lifeEventCatalog";

/**
 * Небольшой стартовый набор возможных психологических последствий событий.
 *
 * Эти правила описывают слабые тенденции, а не обязательные реакции.
 * Перед передачей правила процессору вызывающая система должна отдельно
 * определить, значимо ли событие для конкретного участника и подходит ли
 * ему описанный контекст.
 *
 * Значения delta намеренно небольшие: одно событие не должно резко менять
 * устойчивую психологическую особенность.
 */
const DEFAULT_RULES: readonly PersonalityFeatureEventRule[] = [
    {
        id: "crisis-rumination",
        eventType: "life_crisis",
        featureId: "rumination",
        valueDelta: 3,
        description: "Тяжёлый кризис может усилить привычку снова и снова обдумывать произошедшее, если персонаж не находит объяснения или выхода.",
    },
    {
        id: "crisis-need-for-control",
        eventType: "life_crisis",
        featureId: "needForControl",
        valueDelta: 2,
        description: "После кризиса, сопровождавшегося беспомощностью и неопределённостью, персонаж может сильнее стремиться контролировать обстоятельства.",
    },
    {
        id: "crisis-emotional-guardedness",
        eventType: "life_crisis",
        featureId: "emotionalGuardedness",
        valueDelta: 2,
        description: "Если кризис сопровождался болезненным раскрытием личных переживаний, персонаж может стать осторожнее в эмоциональной открытости.",
    },
    {
        id: "bereavement-rumination",
        eventType: "family_member_died",
        featureId: "rumination",
        valueDelta: 3,
        description: "Тяжёлая утрата может усилить мысленное возвращение к воспоминаниям, несказанным словам и обстоятельствам потери.",
    },
    {
        id: "bereavement-fear-of-loneliness",
        eventType: "family_member_died",
        featureId: "fearOfLoneliness",
        valueDelta: 2,
        description: "Потеря близкого человека может усилить страх одиночества, если умерший был важной частью повседневной жизни персонажа.",
    },
    {
        id: "bereavement-emotional-suppression",
        eventType: "family_member_died",
        featureId: "emotionalSuppression",
        valueDelta: 2,
        description: "Если персонажу пришлось скрывать горе или не было безопасного пространства для его выражения, он может чаще подавлять эмоции.",
    },
    {
        id: "conflict-holds-grudges",
        eventType: "serious_conflict",
        featureId: "holdsGrudges",
        valueDelta: 3,
        description: "Несправедливый или болезненный конфликт может усилить склонность помнить обиды, особенно если вред не был признан.",
    },
    {
        id: "conflict-shame-sensitivity",
        eventType: "serious_conflict",
        featureId: "shameSensitivity",
        valueDelta: 2,
        description: "Публичное унижение или высмеивание во время конфликта может повысить чувствительность персонажа к стыду.",
    },
    {
        id: "conflict-emotional-guardedness",
        eventType: "serious_conflict",
        featureId: "emotionalGuardedness",
        valueDelta: 2,
        description: "Конфликт с человеком, которому персонаж доверял, может сделать его осторожнее в раскрытии личных переживаний.",
    },
    {
        id: "reconciliation-holds-grudges",
        eventType: "reconciliation",
        featureId: "holdsGrudges",
        valueDelta: -2,
        description: "Искреннее примирение с признанием причинённого вреда может постепенно ослабить склонность удерживать обиду.",
    },
    {
        id: "reconciliation-emotional-guardedness",
        eventType: "reconciliation",
        featureId: "emotionalGuardedness",
        valueDelta: -2,
        description: "Восстановление доверия после конфликта может немного облегчить эмоциональную открытость с конкретным человеком.",
    },
    {
        id: "friendship-ended-fear-of-loneliness",
        eventType: "friendship_ended",
        featureId: "fearOfLoneliness",
        valueDelta: 2,
        description: "Потеря значимой дружбы может усилить страх одиночества, если дружба была важной опорой персонажа.",
    },
    {
        id: "friendship-ended-holds-grudges",
        eventType: "friendship_ended",
        featureId: "holdsGrudges",
        valueDelta: 2,
        description: "Болезненное или несправедливое прекращение дружбы может усилить склонность помнить обиды.",
    },
    {
        id: "breakup-rumination",
        eventType: "romantic_relationship_ended",
        featureId: "rumination",
        valueDelta: 3,
        description: "Тяжёлое расставание может усилить повторное прокручивание разговоров и попытки найти причины произошедшего.",
    },
    {
        id: "breakup-fear-of-abandonment",
        eventType: "romantic_relationship_ended",
        featureId: "fearOfAbandonment",
        valueDelta: 2,
        description: "Неожиданный разрыв значимых отношений может усилить страх быть оставленным, если персонаж воспринимает случившееся как отвержение.",
    },
    {
        id: "breakup-emotional-guardedness",
        eventType: "romantic_relationship_ended",
        featureId: "emotionalGuardedness",
        valueDelta: 2,
        description: "Предательство или болезненное нарушение доверия при расставании может усилить осторожность в эмоциональном сближении.",
    },
    {
        id: "friendship-formed-fear-of-loneliness",
        eventType: "became_friends",
        featureId: "fearOfLoneliness",
        valueDelta: -2,
        description: "Формирование действительно значимой и надёжной дружбы может немного ослабить переживание одиночества.",
    },
    {
        id: "friendship-formed-emotional-guardedness",
        eventType: "became_friends",
        featureId: "emotionalGuardedness",
        valueDelta: -2,
        description: "Постепенно возникшее доверие в новой дружбе может облегчить эмоциональную открытость с этим человеком.",
    },
    {
        id: "child-born-caretaking",
        eventType: "child_born",
        featureId: "caretakingTendency",
        valueDelta: 3,
        description: "Если персонаж активно принимает на себя заботу о новорождённом, этот опыт может укрепить привычку заботиться о близких.",
    },
    {
        id: "adoption-caretaking",
        eventType: "adoption",
        featureId: "caretakingTendency",
        valueDelta: 3,
        description: "Осознанное принятие ответственности за ребёнка может укрепить склонность заботиться о благополучии близких.",
    },
    {
        id: "job-loss-fear-of-failure",
        eventType: "lost_job",
        featureId: "fearOfFailure",
        valueDelta: 2,
        description: "Если потеря работы переживается как личная неудача, а не как внешнее обстоятельство, она может усилить страх будущих провалов.",
    },
    {
        id: "job-loss-need-for-control",
        eventType: "lost_job",
        featureId: "needForControl",
        valueDelta: 2,
        description: "Внезапная потеря стабильности может усилить стремление заранее контролировать риски и обстоятельства.",
    },
    {
        id: "financial-loss-rumination",
        eventType: "financial_loss",
        featureId: "rumination",
        valueDelta: 2,
        description: "Серьёзные финансовые потери могут усилить повторное обдумывание решений и возможных способов избежать ущерба.",
    },
    {
        id: "financial-loss-need-for-control",
        eventType: "financial_loss",
        featureId: "needForControl",
        valueDelta: 2,
        description: "После финансового потрясения персонаж может сильнее стремиться контролировать расходы и связанные с ними обстоятельства.",
    },
    {
        id: "injury-conceals-vulnerability",
        eventType: "injury_sustained",
        featureId: "concealsVulnerability",
        valueDelta: 2,
        description: "Если персонаж воспринимает травму как проявление слабости и вынужден скрывать боль, он может чаще маскировать уязвимость.",
    },
    {
        id: "injury-difficulty-asking-for-help",
        eventType: "injury_sustained",
        featureId: "difficultyAskingForHelp",
        valueDelta: 2,
        description: "Если во время восстановления персонажу было трудно просить о необходимой помощи, это может укрепить соответствующее внутреннее сопротивление.",
    },
    {
        id: "personal-milestone-fear-of-failure",
        eventType: "personal_milestone",
        featureId: "fearOfFailure",
        valueDelta: -2,
        description: "Успешное преодоление лично значимого препятствия может немного ослабить страх неудачи.",
    },
    {
        id: "personal-milestone-self-reliance",
        eventType: "personal_milestone",
        featureId: "selfReliance",
        valueDelta: 2,
        description: "Самостоятельно достигнутая важная цель может укрепить уверенность персонажа в способности справляться с трудностями.",
    },
    {
        id: "community-joined-fear-of-loneliness",
        eventType: "joined_community",
        featureId: "fearOfLoneliness",
        valueDelta: -2,
        description: "Если сообщество стало для персонажа источником реальных связей и поддержки, страх одиночества может немного ослабнуть.",
    },
    {
        id: "community-joined-emotional-guardedness",
        eventType: "joined_community",
        featureId: "emotionalGuardedness",
        valueDelta: -2,
        description: "Безопасное и принимающее сообщество может постепенно облегчить эмоциональную настороженность.",
    },
];

export const DEFAULT_PERSONALITY_FEATURE_EVENT_RULE_SET: PersonalityFeatureEventRuleSet =
    createPersonalityFeatureEventRuleSet(DEFAULT_RULES);

/** Возвращает копии стандартных правил для указанного типа события. */
export function getDefaultPersonalityFeatureEventRules(
    eventType: LifeEventType,
): PersonalityFeatureEventRule[] {
    return getPersonalityFeatureEventRules(
        DEFAULT_PERSONALITY_FEATURE_EVENT_RULE_SET,
        eventType,
    );
}
