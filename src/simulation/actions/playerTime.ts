import {
    advanceGameTimeBy,
    getGameTimeState,
} from "../time/store";

import {
    getAllCharacters,
    getPlayerCharacter,
    updateCharacter,
    updatePlayerCharacter,
    advanceCharacterStateSegment,
} from "../character";

import type {
    SleepSurface,
} from "../character/sleepQuality";

/**
 * Продвигает общие игровые часы один раз и обновляет состояние
 * каждого зарегистрированного персонажа за тот же временной отрезок.
 *
 * NPC пока сохраняют текущую активность (по умолчанию standing).
 * Их самостоятельный выбор действий будет подключён отдельной системой.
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

    let player = getPlayerCharacter();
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

        // Мировые часы продвигаются один раз на весь мир.
        advanceGameTimeBy(segmentMinutes);

        const totalMinutes =
            getGameTimeState().clock.totalMinutes;

        const dayEnded =
            segmentMinutes === minutesUntilMidnight;

        player = advanceCharacterStateSegment(
            player,
            segmentMinutes,
            totalMinutes,
            dayEnded,
            recoveryMultiplier,
            sleepSurface,
        );

        // Каждый NPC получает тот же интервал, но не двигает часы повторно.
        for (const character of getAllCharacters()) {
            if (character.id === "player") {
                continue;
            }

            const updatedCharacter = advanceCharacterStateSegment(
                character,
                segmentMinutes,
                totalMinutes,
                dayEnded,
            );

            updateCharacter(character.id, updatedCharacter);
        }

        remainingMinutes -= segmentMinutes;
    }

    updatePlayerCharacter(player);
}
