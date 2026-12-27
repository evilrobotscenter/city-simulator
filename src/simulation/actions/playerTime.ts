
import {
    advanceGameTimeBy,
    getGameTimeState,
} from "../time/store";

import {
    getPlayerCharacter,
    updatePlayerCharacter,
    processDailyPhysiology,
    applyActivityEnergy,
    recoverPhysicalFatigue,
    calculatePhysicalFatigueRecovery,
} from "../character";

import type {
    SleepSurface,
} from "../character/sleepQuality";

import {
    advanceNeeds,
} from "../needs";

import {
    recoverInjuries,
} from "../character/injuryRecoverySimulation";

import {
    recoverIllnesses,
} from "../character/illnessRecoverySimulation";

/**
 * Продвигает игровое время и обновляет состояние персонажа.
 *
 * recoveryMultiplier влияет только на восстановление
 * обычной энергии.
 *
 * sleepSurface определяет эффективность восстановления
 * физиологической усталости во время сна.
 */
export function advancePlayerTimeBy(
    minutes: number,
    recoveryMultiplier: number = 1,
    sleepSurface: SleepSurface = "bed",
): void {
    if (!Number.isSafeInteger(minutes) || minutes < 0) {
        throw new Error(
            "Продолжительность должна быть целым неотрицательным числом минут.",
        );
    }

    if (
        !Number.isFinite(recoveryMultiplier) ||
        recoveryMultiplier < 0
    ) {
        throw new Error(
            "Коэффициент восстановления энергии должен быть неотрицательным числом.",
        );
    }

    if (minutes === 0) {
        return;
    }

    let character = getPlayerCharacter();
    let remainingMinutes = minutes;

    while (remainingMinutes > 0) {
        const timeState = getGameTimeState();

        const currentMinutes =
            timeState.clock.time.hour * 60 +
            timeState.clock.time.minute;

        const minutesUntilMidnight =
            1440 - currentMinutes;

        const segmentMinutes = Math.min(
            remainingMinutes,
            minutesUntilMidnight,
        );

        if (segmentMinutes <= 0) {
            throw new Error(
                "Не удалось определить продолжительность временного отрезка.",
            );
        }

        advanceGameTimeBy(segmentMinutes);

        const updatedTimeState = getGameTimeState();

        const totalMinutes =
            updatedTimeState.clock.totalMinutes;

        const updatedNeeds = advanceNeeds(
            character.needs,
            totalMinutes,
            {
                activity: character.currentActivity,
            },
        );

        character = {
            ...character,
            needs: updatedNeeds,
        };

        // Восстановление обычной энергии.
        character = applyActivityEnergy(
            character,
            character.currentActivity,
            segmentMinutes,
            recoveryMultiplier,
        );

        // Отдельное восстановление физиологической усталости.
        const fatigueRecovery =
            calculatePhysicalFatigueRecovery(
                character.currentActivity,
                segmentMinutes,
                sleepSurface,
            );

        character = {
            ...character,
            physicalFatigue: recoverPhysicalFatigue(
                character.physicalFatigue,
                fatigueRecovery,
            ),
        };

        const elapsedHours = segmentMinutes / 60;

        character = {
            ...character,
            health: recoverIllnesses(
                recoverInjuries(
                    character.health,
                    elapsedHours,
                ),
                elapsedHours,
            ),
            nutrition: {
                ...character.nutrition,
                dailyElapsedMinutes:
                    character.nutrition.dailyElapsedMinutes +
                    segmentMinutes,
            },
        };

        remainingMinutes -= segmentMinutes;

        if (segmentMinutes === minutesUntilMidnight) {
            character = processDailyPhysiology(character);
        }
    }

    updatePlayerCharacter(character);
}
