import {
    advanceGameTimeBy,
    getGameTimeState,
} from "../time/store";

import {
    getPlayerCharacter,
    updatePlayerCharacter,
    advanceCharacterStateSegment,
} from "../character";

import type {
    SleepSurface,
} from "../character/sleepQuality";

/**
 * Продвигает общие игровые часы и обновляет состояние игрока.
 *
 * Физиологическое обновление одного персонажа вынесено
 * в advanceCharacterStateSegment(), чтобы эту же механику
 * могли использовать NPC без повторного продвижения мировых часов.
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

        // Мировые часы продвигаются только один раз.
        advanceGameTimeBy(segmentMinutes);

        const totalMinutes =
            getGameTimeState().clock.totalMinutes;

        character = advanceCharacterStateSegment(
            character,
            segmentMinutes,
            totalMinutes,
            segmentMinutes === minutesUntilMidnight,
            recoveryMultiplier,
            sleepSurface,
        );

        remainingMinutes -= segmentMinutes;
    }

    updatePlayerCharacter(character);
}
