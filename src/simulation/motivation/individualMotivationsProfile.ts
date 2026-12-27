import {
    MOTIVATION_CATALOG,
    type MotivationId,
} from "./motivationCatalog";

export interface IndividualMotivationSettings {
    /** Учитывается ли эта мотивация при формировании жизненных стремлений NPC. */
    enabled: boolean;

    /** Насколько важна эта мотивация конкретному персонажу: 0–100. */
    importance: number;
}

export interface IndividualMotivationsProfile {
    characterId: string;
    motivations: Record<MotivationId, IndividualMotivationSettings>;
}

export type IndividualMotivationOverrides = Partial<
    Record<MotivationId, Partial<IndividualMotivationSettings>>
>;

/**
 * Проверяет индивидуальную настройку мотивации.
 */
function validateSetting(
    motivationId: MotivationId,
    setting: IndividualMotivationSettings,
): void {
    if (typeof setting.enabled !== "boolean") {
        throw new Error(
            `Параметр "enabled" для мотивации "${motivationId}" должен быть логическим значением.`,
        );
    }

    if (
        typeof setting.importance !== "number" ||
        !Number.isFinite(setting.importance) ||
        setting.importance < 0 ||
        setting.importance > 100
    ) {
        throw new Error(
            `Важность мотивации "${motivationId}" должна быть числом от 0 до 100.`,
        );
    }
}

/**
 * Создаёт индивидуальный профиль всех известных мотиваций персонажа.
 *
 * Все мотивации по умолчанию выключены: сам факт наличия мотивации
 * в общем каталоге не означает, что она свойственна каждому NPC.
 * Значимость включённых мотиваций задаётся индивидуально.
 */
export function createIndividualMotivationsProfile(
    characterId: string,
    overrides: IndividualMotivationOverrides = {},
): IndividualMotivationsProfile {
    if (typeof characterId !== "string" || !characterId.trim()) {
        throw new Error(
            "Для индивидуального профиля мотиваций нужен идентификатор персонажа.",
        );
    }

    for (const key of Object.keys(overrides)) {
        if (!Object.prototype.hasOwnProperty.call(MOTIVATION_CATALOG, key)) {
            throw new Error(`Неизвестная мотивация в индивидуальных настройках: "${key}".`);
        }
    }

    const motivations = {} as Record<
        MotivationId,
        IndividualMotivationSettings
    >;

    for (const rawMotivationId of Object.keys(MOTIVATION_CATALOG)) {
        const motivationId = rawMotivationId as MotivationId;
        const override = overrides[motivationId];

        const setting: IndividualMotivationSettings = {
            enabled: false,
            importance: 50,
            ...override,
        };

        validateSetting(motivationId, setting);
        motivations[motivationId] = setting;
    }

    return {
        characterId,
        motivations,
    };
}

/** Возвращает индивидуальные настройки одной мотивации. */
export function getIndividualMotivationSettings(
    profile: IndividualMotivationsProfile,
    motivationId: MotivationId,
): IndividualMotivationSettings {
    return profile.motivations[motivationId];
}
