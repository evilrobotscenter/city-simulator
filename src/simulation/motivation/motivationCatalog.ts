/**
 * Расширяемый каталог жизненных мотиваций и ценностных ориентиров NPC.
 *
 * Каталог описывает возможные направления стремлений, а не текущее
 * состояние персонажа и не конкретные игровые цели.
 *
 * Индивидуальная выраженность мотиваций будет храниться отдельно:
 * наличие определения в каталоге не означает, что оно важно каждому NPC.
 */

export type MotivationCategory =
    | "relationships"
    | "achievement"
    | "personalGrowth"
    | "lifestyle"
    | "security"
    | "socialContribution";

export type MotivationId =
    | "family"
    | "parenthood"
    | "romanticPartnership"
    | "friendship"
    | "communityBelonging"
    | "career"
    | "financialProsperity"
    | "socialRecognition"
    | "creativity"
    | "knowledge"
    | "mastery"
    | "independence"
    | "freedom"
    | "stability"
    | "adventure"
    | "healthAndFitness"
    | "leisure"
    | "helpingOthers"
    | "socialContribution";

export interface MotivationDefinition {
    id: MotivationId;
    name: string;
    description: string;
    category: MotivationCategory;
}

/**
 * Определения не содержат универсальных весов или обязательных мотиваций.
 * Их значимость и сочетания будут задаваться индивидуально для каждого NPC.
 */
export const MOTIVATION_CATALOG: Readonly<
    Record<MotivationId, MotivationDefinition>
> = {
    family: {
        id: "family",
        name: "Семья",
        description:
            "Стремление создать, сохранить или укрепить семейные связи и домашний круг близких.",
        category: "relationships",
    },
    parenthood: {
        id: "parenthood",
        name: "Родительство",
        description:
            "Желание стать родителем или уделять важное место воспитанию и благополучию детей.",
        category: "relationships",
    },
    romanticPartnership: {
        id: "romanticPartnership",
        name: "Романтическое партнёрство",
        description:
            "Стремление найти или поддерживать значимые романтические отношения.",
        category: "relationships",
    },
    friendship: {
        id: "friendship",
        name: "Дружба",
        description:
            "Стремление заводить друзей, поддерживать дружеские связи и иметь близкий круг общения.",
        category: "relationships",
    },
    communityBelonging: {
        id: "communityBelonging",
        name: "Принадлежность к сообществу",
        description:
            "Стремление быть частью компании, группы по интересам, района или другого сообщества.",
        category: "relationships",
    },
    career: {
        id: "career",
        name: "Карьера",
        description:
            "Стремление развиваться в профессии, получать более ответственную работу и достигать профессиональных целей.",
        category: "achievement",
    },
    financialProsperity: {
        id: "financialProsperity",
        name: "Финансовое благополучие",
        description:
            "Стремление повышать доход, накапливать средства и позволять себе желаемый уровень жизни.",
        category: "achievement",
    },
    socialRecognition: {
        id: "socialRecognition",
        name: "Общественное признание",
        description:
            "Стремление заслужить уважение, известность или признание своих достижений.",
        category: "achievement",
    },
    creativity: {
        id: "creativity",
        name: "Творчество",
        description:
            "Стремление создавать собственные произведения, идеи, проекты или необычные решения.",
        category: "personalGrowth",
    },
    knowledge: {
        id: "knowledge",
        name: "Знания",
        description:
            "Стремление узнавать новое, учиться и расширять понимание мира.",
        category: "personalGrowth",
    },
    mastery: {
        id: "mastery",
        name: "Мастерство",
        description:
            "Стремление совершенствовать навыки и добиваться высокого уровня в выбранном деле.",
        category: "personalGrowth",
    },
    independence: {
        id: "independence",
        name: "Самостоятельность",
        description:
            "Стремление самостоятельно принимать решения и справляться с жизненными задачами.",
        category: "lifestyle",
    },
    freedom: {
        id: "freedom",
        name: "Свобода",
        description:
            "Стремление избегать чрезмерных ограничений и самостоятельно выбирать образ жизни.",
        category: "lifestyle",
    },
    stability: {
        id: "stability",
        name: "Стабильность",
        description:
            "Стремление к предсказуемой жизни, устойчивому распорядку и надёжному положению.",
        category: "security",
    },
    adventure: {
        id: "adventure",
        name: "Приключения",
        description:
            "Стремление к новым впечатлениям, поездкам, экспериментам и необычному жизненному опыту.",
        category: "lifestyle",
    },
    healthAndFitness: {
        id: "healthAndFitness",
        name: "Здоровье и физическая форма",
        description:
            "Стремление поддерживать здоровье, физическую форму и активный образ жизни.",
        category: "lifestyle",
    },
    leisure: {
        id: "leisure",
        name: "Досуг и удовольствие от жизни",
        description:
            "Стремление находить время для отдыха, развлечений и занятий ради собственного удовольствия.",
        category: "lifestyle",
    },
    helpingOthers: {
        id: "helpingOthers",
        name: "Помощь другим",
        description:
            "Стремление поддерживать конкретных людей, помогать близким или тем, кто оказался в трудной ситуации.",
        category: "socialContribution",
    },
    socialContribution: {
        id: "socialContribution",
        name: "Вклад в общество",
        description:
            "Стремление улучшать жизнь окружающих, участвовать в общественных делах или менять город к лучшему.",
        category: "socialContribution",
    },
};

/** Возвращает определение мотивации по её идентификатору. */
export function getMotivationDefinition(
    motivationId: MotivationId,
): MotivationDefinition {
    return MOTIVATION_CATALOG[motivationId];
}

/** Возвращает определения указанной категории в порядке каталога. */
export function getMotivationsByCategory(
    category: MotivationCategory,
): MotivationDefinition[] {
    return Object.values(MOTIVATION_CATALOG).filter(
        (definition) => definition.category === category,
    );
}
