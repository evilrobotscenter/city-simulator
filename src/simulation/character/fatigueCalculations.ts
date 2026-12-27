
export type FatigueLevel =
    | "energetic"
    | "normal"
    | "tired"
    | "very_tired"
    | "exhausted"
    | "collapsed";

export interface FatigueState {
    level: FatigueLevel;
    name: string;
    activityMultiplier: number;
    description: string;
}

export function calculateFatigue(
    energy: number,
): FatigueState {
    if (
        !Number.isFinite(energy) ||
        energy < 0 ||
        energy > 100
    ) {
        throw new Error(
            "Уровень энергии должен находиться от 0 до 100.",
        );
    }

    if (energy >= 80) {
        return {
            level: "energetic",
            name: "Бодрость",
            activityMultiplier: 1,
            description: "Персонаж полон сил.",
        };
    }

    if (energy >= 60) {
        return {
            level: "normal",
            name: "Нормальное состояние",
            activityMultiplier: 1,
            description: "Персонаж чувствует себя нормально.",
        };
    }

    if (energy >= 40) {
        return {
            level: "tired",
            name: "Утомление",
            activityMultiplier: 0.95,
            description: "Персонаж начинает уставать.",
        };
    }

    if (energy >= 20) {
        return {
            level: "very_tired",
            name: "Сильная усталость",
            activityMultiplier: 0.8,
            description: "Физическая эффективность заметно снижена.",
        };
    }

    if (energy > 0) {
        return {
            level: "exhausted",
            name: "Истощение",
            activityMultiplier: 0.6,
            description: "Персонажу тяжело выполнять физические действия.",
        };
    }

    return {
        level: "collapsed",
        name: "Полное истощение",
        activityMultiplier: 0.3,
        description: "Запас энергии полностью исчерпан.",
    };
}

/**
 * Рассчитывает эффективность физической активности
 * с учётом текущей усталости.
 */
export function calculatePhysicalEfficiency(
    energy: number,
): number {
    return calculateFatigue(energy).activityMultiplier;
}
