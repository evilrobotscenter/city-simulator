/**
 * Детерминированный источник псевдослучайных чисел для генерации личности.
 *
 * Одинаковый seed всегда создаёт одинаковую последовательность.
 * Генератор не использует и не изменяет глобальный Math.random(),
 * поэтому его результат не зависит от порядка других игровых систем.
 */

export type PersonalitySeed = string | number;

export interface PersonalityRandomSource {
    /** Возвращает число в диапазоне [0, 1). */
    next(): number;
}

function normalizeSeed(seed: PersonalitySeed): string {
    if (typeof seed === "string") {
        const normalized = seed.trim();

        if (!normalized) {
            throw new Error("Seed генератора личности не может быть пустым.");
        }

        return normalized;
    }

    if (typeof seed !== "number" || !Number.isFinite(seed)) {
        throw new Error("Числовой seed генератора личности должен быть конечным числом.");
    }

    return String(seed);
}

/** Преобразует строковый seed в 32-битное начальное состояние. */
function hashSeed(seed: string): number {
    let hash = 0x811c9dc5;

    for (let index = 0; index < seed.length; index += 1) {
        hash ^= seed.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193);
    }

    return hash >>> 0;
}

/**
 * Создаёт независимый детерминированный источник случайных чисел.
 *
 * Используется алгоритм Mulberry32 с начальным состоянием,
 * полученным из seed посредством FNV-1a.
 */
export function createPersonalityRandom(
    seed: PersonalitySeed,
): PersonalityRandomSource {
    let state = hashSeed(normalizeSeed(seed));

    return {
        next(): number {
            state = (state + 0x6d2b79f5) | 0;

            let value = state;
            value = Math.imul(value ^ (value >>> 15), value | 1);
            value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

            return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
        },
    };
}
