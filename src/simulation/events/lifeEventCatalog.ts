/**
 * Каталог значимых жизненных событий NPC.
 *
 * Каталог описывает типы событий, которые могут происходить в жизни
 * персонажей. Он не создаёт события, не хранит их историю и не применяет
 * последствия. Конкретные данные события и его обработка будут добавлены
 * отдельными модулями.
 *
 * Наличие типа в каталоге не означает, что событие обязательно произойдёт
 * с каждым NPC или что оно автоматически изменяет мотивации.
 */

export type LifeEventCategory =
    | "personal"
    | "relationships"
    | "family"
    | "work"
    | "finances"
    | "housing"
    | "health"
    | "education"
    | "social";

export type LifeEventType =
    | "moved_to_city"
    | "moved_away"
    | "personal_milestone"
    | "life_crisis"
    | "met_person"
    | "became_friends"
    | "friendship_ended"
    | "started_romantic_relationship"
    | "romantic_relationship_ended"
    | "marriage"
    | "divorce"
    | "serious_conflict"
    | "reconciliation"
    | "pregnancy"
    | "child_born"
    | "adoption"
    | "child_left_home"
    | "family_member_died"
    | "got_job"
    | "lost_job"
    | "changed_job"
    | "promotion"
    | "retirement"
    | "financial_gain"
    | "financial_loss"
    | "took_on_debt"
    | "paid_off_debt"
    | "moved_home"
    | "started_cohabitation"
    | "ended_cohabitation"
    | "illness_started"
    | "injury_sustained"
    | "recovered"
    | "started_education"
    | "graduated"
    | "joined_community"
    | "left_community"
    | "major_social_event";

export interface LifeEventDefinition {
    id: LifeEventType;
    name: string;
    description: string;
    category: LifeEventCategory;
}

/**
 * Каталог содержит только устойчивые, потенциально значимые события.
 * Повседневные действия (приём пищи, поездка на работу, обычный разговор)
 * не относятся к жизненным событиям и должны обрабатываться другими системами.
 */
export const LIFE_EVENT_CATALOG: Readonly<
    Record<LifeEventType, LifeEventDefinition>
> = {
    moved_to_city: {
        id: "moved_to_city",
        name: "Переезд в город",
        description: "Персонаж переехал в город и начинает обустраивать здесь жизнь.",
        category: "personal",
    },
    moved_away: {
        id: "moved_away",
        name: "Отъезд из города",
        description: "Персонаж покинул город на длительный срок или окончательно.",
        category: "personal",
    },
    personal_milestone: {
        id: "personal_milestone",
        name: "Личное достижение",
        description: "Персонаж достиг важной личной цели или преодолел значимый этап.",
        category: "personal",
    },
    life_crisis: {
        id: "life_crisis",
        name: "Жизненный кризис",
        description: "Персонаж переживает серьёзный жизненный кризис.",
        category: "personal",
    },
    met_person: {
        id: "met_person",
        name: "Значимое знакомство",
        description: "Персонаж познакомился с человеком, который может стать важным в его жизни.",
        category: "relationships",
    },
    became_friends: {
        id: "became_friends",
        name: "Начало дружбы",
        description: "Между персонажами сформировалась дружеская связь.",
        category: "relationships",
    },
    friendship_ended: {
        id: "friendship_ended",
        name: "Прекращение дружбы",
        description: "Дружеская связь между персонажами прекратилась.",
        category: "relationships",
    },
    started_romantic_relationship: {
        id: "started_romantic_relationship",
        name: "Начало романтических отношений",
        description: "Персонажи начали романтические отношения.",
        category: "relationships",
    },
    romantic_relationship_ended: {
        id: "romantic_relationship_ended",
        name: "Окончание романтических отношений",
        description: "Романтические отношения между персонажами завершились.",
        category: "relationships",
    },
    marriage: {
        id: "marriage",
        name: "Заключение брака",
        description: "Персонажи вступили в брак.",
        category: "family",
    },
    divorce: {
        id: "divorce",
        name: "Развод",
        description: "Персонажи официально расторгли брак.",
        category: "family",
    },
    serious_conflict: {
        id: "serious_conflict",
        name: "Серьёзный конфликт",
        description: "Между персонажами произошёл конфликт с возможными долгосрочными последствиями.",
        category: "relationships",
    },
    reconciliation: {
        id: "reconciliation",
        name: "Примирение",
        description: "Персонажи восстановили отношения после конфликта или разрыва.",
        category: "relationships",
    },
    pregnancy: {
        id: "pregnancy",
        name: "Беременность",
        description: "Стало известно о беременности персонажа.",
        category: "family",
    },
    child_born: {
        id: "child_born",
        name: "Рождение ребёнка",
        description: "У персонажа или семьи родился ребёнок.",
        category: "family",
    },
    adoption: {
        id: "adoption",
        name: "Усыновление или удочерение",
        description: "Персонаж или семья приняли ребёнка в семью.",
        category: "family",
    },
    child_left_home: {
        id: "child_left_home",
        name: "Ребёнок покинул родительский дом",
        description: "Взрослый ребёнок начал самостоятельную жизнь отдельно от родителей.",
        category: "family",
    },
    family_member_died: {
        id: "family_member_died",
        name: "Смерть члена семьи",
        description: "Умер близкий родственник или член семьи персонажа.",
        category: "family",
    },
    got_job: {
        id: "got_job",
        name: "Получение работы",
        description: "Персонаж устроился на новую работу.",
        category: "work",
    },
    lost_job: {
        id: "lost_job",
        name: "Потеря работы",
        description: "Персонаж лишился работы.",
        category: "work",
    },
    changed_job: {
        id: "changed_job",
        name: "Смена работы",
        description: "Персонаж перешёл на другую работу или сменил профессию.",
        category: "work",
    },
    promotion: {
        id: "promotion",
        name: "Повышение",
        description: "Персонаж получил повышение или заметно вырос в должности.",
        category: "work",
    },
    retirement: {
        id: "retirement",
        name: "Выход на пенсию",
        description: "Персонаж завершил трудовую карьеру и вышел на пенсию.",
        category: "work",
    },
    financial_gain: {
        id: "financial_gain",
        name: "Значительное улучшение финансов",
        description: "Персонаж получил существенный доход, наследство или иное финансовое приобретение.",
        category: "finances",
    },
    financial_loss: {
        id: "financial_loss",
        name: "Значительная финансовая потеря",
        description: "Персонаж понёс серьёзные финансовые потери.",
        category: "finances",
    },
    took_on_debt: {
        id: "took_on_debt",
        name: "Получение долга",
        description: "Персонаж взял кредит или приобрёл существенные долговые обязательства.",
        category: "finances",
    },
    paid_off_debt: {
        id: "paid_off_debt",
        name: "Погашение долга",
        description: "Персонаж полностью или существенно погасил долговые обязательства.",
        category: "finances",
    },
    moved_home: {
        id: "moved_home",
        name: "Смена жилья",
        description: "Персонаж переехал в другое жильё.",
        category: "housing",
    },
    started_cohabitation: {
        id: "started_cohabitation",
        name: "Начало совместного проживания",
        description: "Персонаж начал жить вместе с партнёром, родственником или другим человеком.",
        category: "housing",
    },
    ended_cohabitation: {
        id: "ended_cohabitation",
        name: "Прекращение совместного проживания",
        description: "Персонаж перестал жить вместе с человеком или группой людей.",
        category: "housing",
    },
    illness_started: {
        id: "illness_started",
        name: "Начало болезни",
        description: "У персонажа началось заболевание, способное повлиять на привычную жизнь.",
        category: "health",
    },
    injury_sustained: {
        id: "injury_sustained",
        name: "Получение травмы",
        description: "Персонаж получил травму, имеющую заметные последствия.",
        category: "health",
    },
    recovered: {
        id: "recovered",
        name: "Выздоровление",
        description: "Персонаж восстановился после болезни или травмы.",
        category: "health",
    },
    started_education: {
        id: "started_education",
        name: "Начало обучения",
        description: "Персонаж начал обучение в учебном заведении или на значимой программе.",
        category: "education",
    },
    graduated: {
        id: "graduated",
        name: "Окончание обучения",
        description: "Персонаж завершил обучение и получил соответствующую квалификацию.",
        category: "education",
    },
    joined_community: {
        id: "joined_community",
        name: "Вступление в сообщество",
        description: "Персонаж присоединился к клубу, объединению или другому сообществу.",
        category: "social",
    },
    left_community: {
        id: "left_community",
        name: "Выход из сообщества",
        description: "Персонаж покинул клуб, объединение или другое сообщество.",
        category: "social",
    },
    major_social_event: {
        id: "major_social_event",
        name: "Значимое общественное событие",
        description: "Персонаж пережил важное публичное или общественное событие.",
        category: "social",
    },
};

/** Возвращает определение события по его типу. */
export function getLifeEventDefinition(
    eventType: LifeEventType,
): LifeEventDefinition {
    return LIFE_EVENT_CATALOG[eventType];
}

/** Возвращает определения событий указанной категории в порядке каталога. */
export function getLifeEventsByCategory(
    category: LifeEventCategory,
): LifeEventDefinition[] {
    return Object.values(LIFE_EVENT_CATALOG).filter(
        (definition) => definition.category === category,
    );
}
