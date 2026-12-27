import type {
    GameDate,
    GameTime,
} from "../time/types";

import {
    getSchedule,
} from "./scheduleStore";

import {
    findActiveScheduleEntry,
} from "./scheduleLookup";

import type {
    ActiveScheduleEntry,
} from "./scheduleLookup";

/**
 * Возвращает активное плановое занятие персонажа
 * на указанную игровую дату и время.
 *
 * Если у персонажа нет зарегистрированного расписания
 * или сейчас нет запланированного занятия — возвращает undefined.
 */
export function getScheduledActivityForCharacter(
    characterId: string,
    date: GameDate,
    time: GameTime,
): ActiveScheduleEntry | undefined {
    const schedule = getSchedule(characterId);

    if (!schedule) {
        return undefined;
    }

    return findActiveScheduleEntry(schedule, date, time);
}
