import {
    advanceNeeds,
} from "../needs";

import {
    applyActivityEnergy,
} from "./activitySimulation";

import {
    calculatePhysicalFatigueRecovery,
} from "./physicalFatigueRecovery";

import {
    recoverPhysicalFatigue,
} from "./physicalFatigue";

import {
    recoverInjuries,
} from "./injuryRecoverySimulation";

import {
    recoverIllnesses,
} from "./illnessRecoverySimulation";

import {
    processDailyPhysiology,
} from "./dailyPhysiologySimulation";

import type {
    CharacterState,
} from "./characterState";

import type {
    SleepSurface,
} from "./sleepQuality";

/**
 * Обновляет состояние одного персонажа за временной отрезок.
 * Игровые часы здесь не меняются: их продвигает отдельный модуль времени.
 *
 * totalMinutes — общее игровое время после завершения отрезка.
 * dayEnded сообщает, что этот отрезок завершился ровно на границе суток.
 */
export function advanceCharacterStateSegment(
    character: CharacterState,
    segmentMinutes: number,
    totalMinutes: number,
    dayEnded: boolean = false,
    recoveryMultiplier: number = 1,
    sleepSurface: SleepSurface = "bed",
): CharacterState {
    if (
        !Number.isSafeInteger(segmentMinutes) ||
        segmentMinutes < 0
    ) {
        throw new Error(
            "Продолжительность отрезка должна быть целым неотрицательным числом минут.",
        );
    }

    if (
        !Number.isSafeInteger(totalMinutes) ||
        totalMinutes < 0
    ) {
        throw new Error(
            "Общее игровое время должно быть целым неотрицательным числом минут.",
        );
    }

    if (totalMinutes < segmentMinutes) {
        throw new Error(
            "Общее игровое время не может быть меньше продолжительности отрезка.",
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

    if (segmentMinutes === 0) {
        return character;
    }

    let updatedCharacter: CharacterState = {
        ...character,
        needs: advanceNeeds(
            character.needs,
            totalMinutes,
            {
                activity: character.currentActivity,
            },
        ),
    };

    // Обычная энергия рассчитывается отдельно от физиологической усталости.
    updatedCharacter = applyActivityEnergy(
        updatedCharacter,
        updatedCharacter.currentActivity,
        segmentMinutes,
        recoveryMultiplier,
    );

    const fatigueRecovery = calculatePhysicalFatigueRecovery(
        updatedCharacter.currentActivity,
        segmentMinutes,
        sleepSurface,
    );

    updatedCharacter = {
        ...updatedCharacter,
        physicalFatigue: recoverPhysicalFatigue(
            updatedCharacter.physicalFatigue,
            fatigueRecovery,
        ),
    };

    const elapsedHours = segmentMinutes / 60;

    updatedCharacter = {
        ...updatedCharacter,
        health: recoverIllnesses(
            recoverInjuries(
                updatedCharacter.health,
                elapsedHours,
            ),
            elapsedHours,
        ),
        nutrition: {
            ...updatedCharacter.nutrition,
            dailyElapsedMinutes:
                updatedCharacter.nutrition.dailyElapsedMinutes +
                segmentMinutes,
        },
    };

    if (dayEnded) {
        updatedCharacter = processDailyPhysiology(
            updatedCharacter,
        );
    }

    return updatedCharacter;
}
