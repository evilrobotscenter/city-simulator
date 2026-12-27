import {
    NEED_CATALOG,
    type NeedId,
} from "./needCatalog";

/**
 * Контекстные условия, влияющие на практический выбор действий.
 *
 * Все значения находятся в диапазоне 0–100:
 * urgency — насколько дорого откладывать удовлетворение потребности;
 * availability — насколько сейчас доступны способы её удовлетворить;
 * opportunity — насколько удачен текущий момент для этого.
 *
 * Контекст не меняет само мотивационное давление потребности.
 */
export interface NeedContextFactors {
    urgency: number;
    availability: number;
    opportunity: number;
}

export interface NeedContextProfile {
    characterId: string;
    needs: Record<NeedId, NeedContextFactors>;
}

export type NeedContextOverrides = Partial<
    Record<NeedId, Partial<NeedContextFactors>>
>;

export const DEFAULT_NEED_CONTEXT: Readonly<NeedContextFactors> = {
    urgency: 50,
    availability: 50,
    opportunity: 50,
};

function validateFactors(
    needId: NeedId,
    factors: NeedContextFactors,
): void {
    for (const field of [
        "urgency",
        "availability",
        "opportunity",
    ] as const) {
        const value = factors[field];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Некорректное значение "${field}" для контекста потребности "${needId}". Ожидается число от 0 до 100.`,
            );
        }
    }
}

/**
 * Создаёт полный контекстный профиль персонажа.
 *
 * Нейтральное значение каждого фактора по умолчанию — 50.
 * Контекст задаётся отдельно для каждой потребности и не меняет
 * индивидуальную важность или удовлетворённость.
 */
export function createNeedContextProfile(
    characterId: string,
    overrides: NeedContextOverrides = {},
): NeedContextProfile {
    if (!characterId.trim()) {
        throw new Error(
            "Для контекстного профиля потребностей нужен идентификатор персонажа.",
        );
    }

    for (const key of Object.keys(overrides)) {
        if (!(key in NEED_CATALOG)) {
            throw new Error(
                `Неизвестная потребность в контекстных настройках: "${key}".`,
            );
        }
    }

    const needs = {} as Record<NeedId, NeedContextFactors>;

    for (const rawNeedId of Object.keys(NEED_CATALOG)) {
        const needId = rawNeedId as NeedId;
        const factors: NeedContextFactors = {
            ...DEFAULT_NEED_CONTEXT,
            ...overrides[needId],
        };

        validateFactors(needId, factors);
        needs[needId] = factors;
    }

    return {
        characterId,
        needs,
    };
}

/** Возвращает контекстные факторы одной потребности. */
export function getNeedContextFactors(
    profile: NeedContextProfile,
    needId: NeedId,
): NeedContextFactors {
    return profile.needs[needId];
}
