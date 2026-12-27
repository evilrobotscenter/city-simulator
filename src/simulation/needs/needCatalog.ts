/**
 * Расширяемый каталог потребностей NPC.
 *
 * Это справочник определений, а не текущее состояние персонажа.
 * Удовлетворённость хранится отдельно от индивидуальной важности потребности.
 */

export type NeedCategory =
    | "physiological"
    | "comfort"
    | "social"
    | "psychological";

export type NeedId =
    | "hunger"
    | "thirst"
    | "sleep"
    | "hygiene"
    | "toilet"
    | "thermalComfort"
    | "homeComfort"
    | "relaxation"
    | "communication"
    | "closeRelationships"
    | "romanticIntimacy"
    | "recognition"
    | "safety"
    | "selfRealization"
    | "variety"
    | "independence";

export interface NeedDefinition {
    id: NeedId;
    name: string;
    description: string;
    category: NeedCategory;

    /** Начальная удовлетворённость: 0 — полностью неудовлетворена, 100 — полностью удовлетворена. */
    initialSatisfaction: number;

    /** Значение по умолчанию для индивидуальной важности потребности: 0–100. */
    defaultImportance: number;

    /** Необязательные потребности не обязаны быть активны у каждого NPC. */
    optional: boolean;
}

export const NEED_CATALOG: Readonly<Record<NeedId, NeedDefinition>> = {
    hunger: {
        id: "hunger",
        name: "Голод",
        description: "Потребность в регулярном получении пищи.",
        category: "physiological",
        initialSatisfaction: 85,
        defaultImportance: 90,
        optional: false,
    },
    thirst: {
        id: "thirst",
        name: "Жажда",
        description: "Потребность в восполнении жидкости.",
        category: "physiological",
        initialSatisfaction: 90,
        defaultImportance: 100,
        optional: false,
    },
    sleep: {
        id: "sleep",
        name: "Сон",
        description: "Потребность во сне и восстановлении после бодрствования.",
        category: "physiological",
        initialSatisfaction: 90,
        defaultImportance: 95,
        optional: false,
    },
    hygiene: {
        id: "hygiene",
        name: "Гигиена",
        description: "Потребность поддерживать чистоту тела и опрятность.",
        category: "physiological",
        initialSatisfaction: 95,
        defaultImportance: 55,
        optional: false,
    },
    toilet: {
        id: "toilet",
        name: "Туалет",
        description: "Физиологическая потребность воспользоваться туалетом.",
        category: "physiological",
        initialSatisfaction: 95,
        defaultImportance: 85,
        optional: false,
    },
    thermalComfort: {
        id: "thermalComfort",
        name: "Температурный комфорт",
        description: "Потребность избегать чрезмерного холода или жары.",
        category: "comfort",
        initialSatisfaction: 90,
        defaultImportance: 50,
        optional: false,
    },
    homeComfort: {
        id: "homeComfort",
        name: "Домашний комфорт",
        description: "Потребность в удобном, приятном и подходящем личном пространстве.",
        category: "comfort",
        initialSatisfaction: 75,
        defaultImportance: 45,
        optional: false,
    },
    relaxation: {
        id: "relaxation",
        name: "Отдых и расслабление",
        description: "Потребность переключаться, отдыхать и восстанавливать психологические силы.",
        category: "comfort",
        initialSatisfaction: 80,
        defaultImportance: 60,
        optional: false,
    },
    communication: {
        id: "communication",
        name: "Общение",
        description: "Потребность во взаимодействии с другими людьми; индивидуальная важность сильно различается.",
        category: "social",
        initialSatisfaction: 75,
        defaultImportance: 50,
        optional: false,
    },
    closeRelationships: {
        id: "closeRelationships",
        name: "Близкие отношения",
        description: "Потребность в доверии, эмоциональной поддержке и значимых связях.",
        category: "social",
        initialSatisfaction: 70,
        defaultImportance: 55,
        optional: false,
    },
    romanticIntimacy: {
        id: "romanticIntimacy",
        name: "Романтическая близость",
        description: "Стремление к романтической и партнёрской близости, если она важна персонажу.",
        category: "social",
        initialSatisfaction: 70,
        defaultImportance: 35,
        optional: true,
    },
    recognition: {
        id: "recognition",
        name: "Признание и уважение",
        description: "Потребность чувствовать, что достижения и вклад персонажа замечают и ценят.",
        category: "social",
        initialSatisfaction: 70,
        defaultImportance: 35,
        optional: true,
    },
    safety: {
        id: "safety",
        name: "Безопасность",
        description: "Потребность ощущать защищённость от угроз и неприемлемого риска.",
        category: "psychological",
        initialSatisfaction: 85,
        defaultImportance: 75,
        optional: false,
    },
    selfRealization: {
        id: "selfRealization",
        name: "Самореализация",
        description: "Потребность развиваться, применять способности и заниматься значимыми делами.",
        category: "psychological",
        initialSatisfaction: 65,
        defaultImportance: 45,
        optional: false,
    },
    variety: {
        id: "variety",
        name: "Разнообразие и новые впечатления",
        description: "Потребность в смене занятий, новых местах и впечатлениях.",
        category: "psychological",
        initialSatisfaction: 70,
        defaultImportance: 35,
        optional: false,
    },
    independence: {
        id: "independence",
        name: "Независимость",
        description: "Потребность самостоятельно принимать решения и контролировать свою жизнь.",
        category: "psychological",
        initialSatisfaction: 75,
        defaultImportance: 45,
        optional: false,
    },
};

/** Возвращает определение потребности по её идентификатору. */
export function getNeedDefinition(needId: NeedId): NeedDefinition {
    return NEED_CATALOG[needId];
}

/** Возвращает все определения указанной категории в порядке каталога. */
export function getNeedsByCategory(category: NeedCategory): NeedDefinition[] {
    return Object.values(NEED_CATALOG).filter(
        (definition) => definition.category === category,
    );
}
