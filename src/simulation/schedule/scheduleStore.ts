import type {
    WeeklySchedule,
} from "./types";

import {
    validateWeeklySchedule,
} from "./scheduleValidation";

/**
 * Отдельное хранилище расписаний.
 * Персонажи хранятся в character/store.ts, здесь — только их планы.
 */
const schedules = new Map<string, WeeklySchedule>();

function validateCharacterId(characterId: string): void {
    if (!characterId.trim()) {
        throw new Error("У расписания должен быть ID персонажа.");
    }
}

function copySchedule(
    schedule: WeeklySchedule,
): WeeklySchedule {
    return schedule.map((entry) => ({
        ...entry,
        days: [...entry.days],
    }));
}

/** Регистрирует расписание нового персонажа. */
export function registerSchedule(
    characterId: string,
    schedule: WeeklySchedule,
): void {
    validateCharacterId(characterId);

    if (schedules.has(characterId)) {
        throw new Error(
            `Расписание персонажа "${characterId}" уже зарегистрировано.`,
        );
    }

    validateWeeklySchedule(schedule);
    schedules.set(characterId, copySchedule(schedule));
}

/** Возвращает копию расписания или undefined, если оно не зарегистрировано. */
export function getSchedule(
    characterId: string,
): WeeklySchedule | undefined {
    validateCharacterId(characterId);

    const schedule = schedules.get(characterId);

    return schedule ? copySchedule(schedule) : undefined;
}

/** Полностью заменяет расписание уже зарегистрированного персонажа. */
export function updateSchedule(
    characterId: string,
    schedule: WeeklySchedule,
): void {
    validateCharacterId(characterId);

    if (!schedules.has(characterId)) {
        throw new Error(
            `Расписание персонажа "${characterId}" не зарегистрировано.`,
        );
    }

    validateWeeklySchedule(schedule);
    schedules.set(characterId, copySchedule(schedule));
}

/** Удаляет расписание. Возвращает true, если запись существовала. */
export function removeSchedule(
    characterId: string,
): boolean {
    validateCharacterId(characterId);

    return schedules.delete(characterId);
}

/** Очищает все расписания. Предназначено в том числе для сброса симуляции и тестов. */
export function clearSchedules(): void {
    schedules.clear();
}
