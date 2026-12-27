import {
    NEED_CATALOG,
    type NeedId,
} from "./needCatalog";

export interface IndividualNeedSettings {
    /** Может ли эта потребность участвовать в мотивации персонажа. */
    enabled: boolean;

    /** Насколько важна потребность конкретному персонажу: 0–100. */
    importance: number;

    /** Насколько остро персонаж реагирует на неудовлетворённость: 0–100. */
    sensitivity: number;
}

export interface IndividualNeedsProfile {
    characterId: string;
    needs: Record<NeedId, IndividualNeedSettings>;
}

export type IndividualNeedOverrides = Partial<
    Record<NeedId, Partial<IndividualNeedSettings>>
>;

const DEFAULT_SENSITIVITY = 50;

function validateSetting(
    needId: NeedId,
    setting: IndividualNeedSettings,
): void {
    for (const field of ["importance", "sensitivity"] as const) {
        const value = setting[field];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Некорректное значение "${field}" для потребности "${needId}". Ожидается число от 0 до 100.`,
            );
        }
    }

    if (typeof setting.enabled !== "boolean") {
        throw new Error(
            `Параметр "enabled" для потребности "${needId}" должен быть логическим значением.`,
        );
    }
}

/**
 * Создаёт индивидуальные настройки всех потребностей персонажа.
 *
 * Не хранит удовлетворённость потребностей: это отдельное текущее состояние.
 * Необязательные потребности по умолчанию выключены.
 */
export function createIndividualNeedsProfile(
    characterId: string,
    overrides: IndividualNeedOverrides = {},
): IndividualNeedsProfile {
    if (!characterId.trim()) {
        throw new Error(
            "Для индивидуального профиля потребностей нужен идентификатор персонажа.",
        );
    }

    for (const key of Object.keys(overrides)) {
        if (!(key in NEED_CATALOG)) {
            throw new Error(
                `Неизвестная потребность в индивидуальных настройках: "${key}".`,
            );
        }
    }

    const needs = {} as Record<NeedId, IndividualNeedSettings>;

    for (const [rawNeedId, definition] of Object.entries(NEED_CATALOG)) {
        const needId = rawNeedId as NeedId;
        const override = overrides[needId];

        const setting: IndividualNeedSettings = {
            enabled: !definition.optional,
            importance: definition.defaultImportance,
            sensitivity: DEFAULT_SENSITIVITY,
            ...override,
        };

        validateSetting(needId, setting);
        needs[needId] = setting;
    }

    return {
        characterId,
        needs,
    };
}

/** Возвращает настройки одной потребности в индивидуальном профиле. */
export function getIndividualNeedSettings(
    profile: IndividualNeedsProfile,
    needId: NeedId,
): IndividualNeedSettings {
    return profile.needs[needId];
}
