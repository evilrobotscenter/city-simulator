import {
    NEED_CATALOG,
    type NeedId,
} from "./needCatalog";

/**
 * Текущее состояние удовлетворённости потребностей персонажа.
 *
 * Это отдельная переходная модель: она пока не синхронизируется
 * с существующим NeedsProfile и не подключена к CharacterState.
 * В дальнейшем обе модели можно будет объединить.
 */
export interface NeedSatisfactionProfile {
    characterId: string;
    satisfaction: Record<NeedId, number>;
    lastUpdatedMinute: number;
}

export type NeedSatisfactionOverrides = Partial<Record<NeedId, number>>;

/** Создаёт состояние удовлетворённости на основе начальных значений каталога. */
export function createNeedSatisfactionProfile(
    characterId: string,
    overrides: NeedSatisfactionOverrides = {},
): NeedSatisfactionProfile {
    if (!characterId.trim()) {
        throw new Error(
            "Для состояния удовлетворённости нужен идентификатор персонажа.",
        );
    }

    for (const key of Object.keys(overrides)) {
        if (!(key in NEED_CATALOG)) {
            throw new Error(
                `Неизвестная потребность в начальном состоянии: "${key}".`,
            );
        }
    }

    const satisfaction = {} as Record<NeedId, number>;

    for (const [rawNeedId, definition] of Object.entries(NEED_CATALOG)) {
        const needId = rawNeedId as NeedId;
        const value = overrides[needId] ?? definition.initialSatisfaction;

        validateSatisfaction(needId, value);
        satisfaction[needId] = value;
    }

    return {
        characterId,
        satisfaction,
        lastUpdatedMinute: 0,
    };
}

/** Возвращает новое состояние с изменённой удовлетворённостью одной потребности. */
export function updateNeedSatisfaction(
    profile: NeedSatisfactionProfile,
    needId: NeedId,
    amount: number,
): NeedSatisfactionProfile {
    if (!Number.isFinite(amount)) {
        throw new Error("Изменение удовлетворённости должно быть числом.");
    }

    const currentValue = profile.satisfaction[needId];
    const updatedValue = Math.max(0, Math.min(100, currentValue + amount));

    return {
        ...profile,
        satisfaction: {
            ...profile.satisfaction,
            [needId]: updatedValue,
        },
    };
}

function validateSatisfaction(needId: NeedId, value: number): void {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0 ||
        value > 100
    ) {
        throw new Error(
            `Некорректная удовлетворённость потребности "${needId}". Ожидается число от 0 до 100.`,
        );
    }
}
