import type {
    CharacterNeeds,
    NeedsProfile,
} from "./types";

const DEFAULT_NEEDS: CharacterNeeds = {
    hunger: 85,
    thirst: 90,
    energy: 90,
    hygiene: 95,
    mood: 75,
    health: 100,
};

export function createNeedsProfile(
    characterId: string,
    initialNeeds: Partial<CharacterNeeds> = {},
): NeedsProfile {
    if (!characterId.trim()) {
        throw new Error(
            "Для профиля потребностей нужен идентификатор персонажа.",
        );
    }

    const needs: CharacterNeeds = {
        ...DEFAULT_NEEDS,
        ...initialNeeds,
    };

    for (const [key, value] of Object.entries(needs)) {
        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Некорректное значение потребности "${key}".`,
            );
        }
    }

    return {
        characterId,
        needs,
        lastUpdatedMinute: 0,
    };
}

export function updateNeed(
    profile: NeedsProfile,
    need: keyof CharacterNeeds,
    amount: number,
): NeedsProfile {
    if (!Number.isFinite(amount)) {
        throw new Error(
            "Изменение потребности должно быть числом.",
        );
    }

    const currentValue = profile.needs[need];

    const updatedValue = Math.max(
        0,
        Math.min(100, currentValue + amount),
    );

    return {
        ...profile,
        needs: {
            ...profile.needs,
            [need]: updatedValue,
        },
    };
}