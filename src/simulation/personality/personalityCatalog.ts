/**
 * Каталог устойчивых черт характера NPC.
 *
 * Каталог описывает измерения личности, а не готовые типы персонажей.
 * Значения конкретного NPC и их происхождение будут храниться отдельно.
 *
 * Все шкалы непрерывные: 0 и 100 обозначают выраженные полюса,
 * а не «плохое» и «хорошее» качество.
 */

export type PersonalityTraitCategory =
    | "temperament"
    | "social"
    | "emotional"
    | "cognitive"
    | "selfRegulation"
    | "interpersonal";

export type PersonalityTraitId =
    | "sociability"
    | "socialConfidence"
    | "assertiveness"
    | "opennessToExperience"
    | "activityLevel"
    | "patience"
    | "impulsivity"
    | "empathy"
    | "trustfulness"
    | "cooperativeness"
    | "generosity"
    | "tactfulness"
    | "loyalty"
    | "dominance"
    | "conflictAvoidance"
    | "emotionalExpressiveness"
    | "emotionalReactivity"
    | "stressResilience"
    | "optimism"
    | "sentimentality"
    | "curiosity"
    | "analyticalThinking"
    | "creativity"
    | "practicality"
    | "riskTolerance"
    | "cognitiveFlexibility"
    | "conscientiousness"
    | "selfDiscipline"
    | "organization"
    | "perseverance"
    | "perfectionism"
    | "selfControl"
    | "warmth"
    | "directness"
    | "forgiveness"
    | "competitiveness"
    | "senseOfHumor"
    | "needForPersonalSpace";

export interface PersonalityTraitDefinition {
    id: PersonalityTraitId;
    name: string;
    description: string;
    category: PersonalityTraitCategory;
    lowPole: string;
    highPole: string;
}

export const PERSONALITY_TRAIT_CATALOG: Readonly<
    Record<PersonalityTraitId, PersonalityTraitDefinition>
> = {
    sociability: {
        id: "sociability",
        name: "Общительность",
        description: "Насколько персонаж стремится к социальным контактам и получает от них удовольствие.",
        category: "temperament",
        lowPole: "предпочитает уединение",
        highPole: "ищет частое общение",
    },
    socialConfidence: {
        id: "socialConfidence",
        name: "Социальная уверенность",
        description: "Насколько свободно персонаж чувствует себя при знакомстве, общении и взаимодействии с группой.",
        category: "temperament",
        lowPole: "скованность в общении",
        highPole: "уверенность среди людей",
    },
    assertiveness: {
        id: "assertiveness",
        name: "Настойчивость",
        description: "Насколько активно персонаж выражает собственную позицию и отстаивает свои интересы.",
        category: "temperament",
        lowPole: "уступчивость",
        highPole: "напористость",
    },
    opennessToExperience: {
        id: "opennessToExperience",
        name: "Открытость новому",
        description: "Интерес к новым занятиям, идеям, впечатлениям и непривычному жизненному опыту.",
        category: "temperament",
        lowPole: "предпочитает привычное",
        highPole: "ищет новое и необычное",
    },
    activityLevel: {
        id: "activityLevel",
        name: "Уровень активности",
        description: "Общая склонность к активному темпу жизни и частой смене занятий.",
        category: "temperament",
        lowPole: "спокойный темп",
        highPole: "высокая активность",
    },
    patience: {
        id: "patience",
        name: "Терпеливость",
        description: "Способность спокойно переносить ожидание, задержки и повторяющиеся трудности.",
        category: "temperament",
        lowPole: "нетерпеливость",
        highPole: "терпеливость",
    },
    impulsivity: {
        id: "impulsivity",
        name: "Импульсивность",
        description: "Склонность действовать под влиянием момента, не обдумав все последствия.",
        category: "temperament",
        lowPole: "обдумывает перед действием",
        highPole: "действует спонтанно",
    },
    empathy: {
        id: "empathy",
        name: "Эмпатия",
        description: "Способность замечать и учитывать чувства, переживания и потребности других людей.",
        category: "social",
        lowPole: "слабо ориентируется на чужие переживания",
        highPole: "тонко чувствует состояние других",
    },
    trustfulness: {
        id: "trustfulness",
        name: "Доверчивость",
        description: "Готовность доверять людям и исходить из добросовестности их намерений.",
        category: "social",
        lowPole: "подозрительность",
        highPole: "легко доверяет",
    },
    cooperativeness: {
        id: "cooperativeness",
        name: "Склонность к сотрудничеству",
        description: "Готовность искать взаимовыгодные решения и согласовывать действия с другими.",
        category: "social",
        lowPole: "предпочитает действовать самостоятельно",
        highPole: "охотно сотрудничает",
    },
    generosity: {
        id: "generosity",
        name: "Щедрость",
        description: "Готовность делиться временем, ресурсами и вниманием без немедленной выгоды.",
        category: "social",
        lowPole: "бережёт собственные ресурсы",
        highPole: "охотно делится",
    },
    tactfulness: {
        id: "tactfulness",
        name: "Тактичность",
        description: "Умение учитывать ситуацию и чувства собеседника при выборе слов и поведения.",
        category: "social",
        lowPole: "говорит резко и прямо",
        highPole: "бережно подбирает слова",
    },
    loyalty: {
        id: "loyalty",
        name: "Верность",
        description: "Склонность сохранять приверженность людям, договорённостям и выбранным отношениям.",
        category: "social",
        lowPole: "легко меняет привязанности",
        highPole: "сильно привязывается и хранит верность",
    },
    dominance: {
        id: "dominance",
        name: "Доминирование",
        description: "Стремление занимать ведущую позицию и влиять на решения в группе или отношениях.",
        category: "social",
        lowPole: "предпочитает следовать за другими",
        highPole: "стремится вести и руководить",
    },
    conflictAvoidance: {
        id: "conflictAvoidance",
        name: "Избегание конфликтов",
        description: "Склонность избегать открытых столкновений даже при наличии разногласий.",
        category: "social",
        lowPole: "готов вступать в спор",
        highPole: "старается не допускать конфронтации",
    },
    emotionalExpressiveness: {
        id: "emotionalExpressiveness",
        name: "Выражение эмоций",
        description: "Насколько заметно персонаж выражает чувства словами, мимикой и поведением.",
        category: "emotional",
        lowPole: "держит чувства при себе",
        highPole: "открыто выражает эмоции",
    },
    emotionalReactivity: {
        id: "emotionalReactivity",
        name: "Эмоциональная реактивность",
        description: "Сила и скорость эмоциональной реакции на события и раздражители.",
        category: "emotional",
        lowPole: "реагирует сдержанно",
        highPole: "реагирует ярко и быстро",
    },
    stressResilience: {
        id: "stressResilience",
        name: "Устойчивость к стрессу",
        description: "Способность сохранять работоспособность и равновесие под давлением обстоятельств.",
        category: "emotional",
        lowPole: "легко теряет равновесие",
        highPole: "устойчив к нагрузке",
    },
    optimism: {
        id: "optimism",
        name: "Оптимизм",
        description: "Склонность ожидать благоприятного исхода и замечать положительные возможности.",
        category: "emotional",
        lowPole: "склонен ожидать трудностей",
        highPole: "ожидает хорошего исхода",
    },
    sentimentality: {
        id: "sentimentality",
        name: "Сентиментальность",
        description: "Насколько сильно персонаж эмоционально привязывается к воспоминаниям, символам и значимым моментам.",
        category: "emotional",
        lowPole: "мало привязан к символам прошлого",
        highPole: "придаёт большое значение воспоминаниям",
    },
    curiosity: {
        id: "curiosity",
        name: "Любознательность",
        description: "Стремление задавать вопросы, исследовать неизвестное и разбираться в причинах явлений.",
        category: "cognitive",
        lowPole: "редко ищет дополнительные сведения",
        highPole: "постоянно интересуется новым",
    },
    analyticalThinking: {
        id: "analyticalThinking",
        name: "Аналитическое мышление",
        description: "Склонность разбирать информацию на части, сопоставлять факты и искать закономерности.",
        category: "cognitive",
        lowPole: "опирается на общее впечатление",
        highPole: "подробно анализирует факты",
    },
    creativity: {
        id: "creativity",
        name: "Креативность",
        description: "Склонность придумывать оригинальные идеи и нестандартные способы решения задач.",
        category: "cognitive",
        lowPole: "предпочитает проверенные решения",
        highPole: "легко придумывает необычные решения",
    },
    practicality: {
        id: "practicality",
        name: "Практичность",
        description: "Ориентация на применимость решений, конкретную пользу и реальные ограничения.",
        category: "cognitive",
        lowPole: "ориентируется на идеи и возможности",
        highPole: "ориентируется на практический результат",
    },
    riskTolerance: {
        id: "riskTolerance",
        name: "Отношение к риску",
        description: "Готовность принимать неопределённость и возможные потери ради потенциальной выгоды.",
        category: "cognitive",
        lowPole: "избегает риска",
        highPole: "готов рисковать",
    },
    cognitiveFlexibility: {
        id: "cognitiveFlexibility",
        name: "Гибкость мышления",
        description: "Способность пересматривать убеждения и менять подход при появлении новых обстоятельств.",
        category: "cognitive",
        lowPole: "придерживается привычной точки зрения",
        highPole: "легко пересматривает взгляды",
    },
    conscientiousness: {
        id: "conscientiousness",
        name: "Добросовестность",
        description: "Склонность серьёзно относиться к обязанностям, обещаниям и последствиям своих действий.",
        category: "selfRegulation",
        lowPole: "легко относится к обязанностям",
        highPole: "ответственно выполняет обязательства",
    },
    selfDiscipline: {
        id: "selfDiscipline",
        name: "Самодисциплина",
        description: "Способность придерживаться намерений и выполнять необходимые действия без внешнего контроля.",
        category: "selfRegulation",
        lowPole: "трудно заставляет себя действовать",
        highPole: "умеет поддерживать режим",
    },
    organization: {
        id: "organization",
        name: "Организованность",
        description: "Склонность планировать время, поддерживать порядок и заранее готовиться к делам.",
        category: "selfRegulation",
        lowPole: "предпочитает импровизировать",
        highPole: "планирует и систематизирует",
    },
    perseverance: {
        id: "perseverance",
        name: "Настойчивость в достижении целей",
        description: "Готовность продолжать начатое при неудачах, задержках и необходимости повторных попыток.",
        category: "selfRegulation",
        lowPole: "быстро теряет интерес",
        highPole: "упорно продолжает начатое",
    },
    perfectionism: {
        id: "perfectionism",
        name: "Перфекционизм",
        description: "Стремление к высоким стандартам и чувствительность к ошибкам и несовершенству результата.",
        category: "selfRegulation",
        lowPole: "доволен приемлемым результатом",
        highPole: "стремится к безупречности",
    },
    selfControl: {
        id: "selfControl",
        name: "Самоконтроль",
        description: "Способность сдерживать непосредственные импульсы и выбирать поведение с учётом последствий.",
        category: "selfRegulation",
        lowPole: "трудно сдерживает импульсы",
        highPole: "хорошо контролирует реакции",
    },
    warmth: {
        id: "warmth",
        name: "Душевная теплота",
        description: "Насколько дружелюбно, заботливо и сердечно персонаж обычно относится к окружающим.",
        category: "interpersonal",
        lowPole: "держит эмоциональную дистанцию",
        highPole: "проявляет тепло и заботу",
    },
    directness: {
        id: "directness",
        name: "Прямолинейность",
        description: "Склонность говорить о желаниях, несогласии и проблемах прямо, без намёков.",
        category: "interpersonal",
        lowPole: "предпочитает намёки и обходные формулировки",
        highPole: "говорит прямо и открыто",
    },
    forgiveness: {
        id: "forgiveness",
        name: "Склонность прощать",
        description: "Готовность со временем отпускать обиды и восстанавливать отношения после проступков.",
        category: "interpersonal",
        lowPole: "долго помнит обиды",
        highPole: "легче прощает",
    },
    competitiveness: {
        id: "competitiveness",
        name: "Соревновательность",
        description: "Насколько персонажу важно сравнивать результаты и добиваться превосходства.",
        category: "interpersonal",
        lowPole: "не любит соревнование",
        highPole: "стремится побеждать",
    },
    senseOfHumor: {
        id: "senseOfHumor",
        name: "Чувство юмора",
        description: "Склонность замечать смешное, шутить и использовать юмор в общении.",
        category: "interpersonal",
        lowPole: "серьёзная манера общения",
        highPole: "часто использует юмор",
    },
    needForPersonalSpace: {
        id: "needForPersonalSpace",
        name: "Потребность в личном пространстве",
        description: "Насколько персонажу важно иметь время, занятия и пространство только для себя.",
        category: "interpersonal",
        lowPole: "комфортно при постоянной близости",
        highPole: "нужно много личного пространства",
    },
};

/** Возвращает определение черты характера по её идентификатору. */
export function getPersonalityTraitDefinition(
    traitId: PersonalityTraitId,
): PersonalityTraitDefinition {
    return PERSONALITY_TRAIT_CATALOG[traitId];
}

/** Возвращает определения указанной категории в порядке каталога. */
export function getPersonalityTraitsByCategory(
    category: PersonalityTraitCategory,
): PersonalityTraitDefinition[] {
    return Object.values(PERSONALITY_TRAIT_CATALOG).filter(
        (definition) => definition.category === category,
    );
}
