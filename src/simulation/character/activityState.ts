import type {
    CharacterState,
} from "./characterState";

import type {
    PhysicalActivity,
} from "./activityTypes";

const ALLOWED_ACTIVITIES: Record<
    PhysicalActivity,
    PhysicalActivity[]
> = {
    standing: [
        "walking",
        "running",
        "cycling",
        "resting",
        "sleeping",
        "training",
        "cleaning",
        "cooking",
    ],
    walking: [
        "standing",
        "running",
        "cycling",
        "resting",
    ],
    running: [
        "standing",
        "walking",
        "resting",
    ],
    cycling: [
        "standing",
        "walking",
        "resting",
    ],
    resting: [
        "standing",
        "sleeping",
    ],
    sleeping: [
        "standing",
    ],
    training: [
        "standing",
    ],
    cleaning: [
        "standing",
    ],
    cooking: [
        "standing",
    ],
};

export function getCharacterActivity(
    character: CharacterState,
): PhysicalActivity {
    return character.currentActivity;
}

/**
 * Проверяет возможность перехода к другой активности.
 */
export function canStartActivity(
    currentActivity: PhysicalActivity,
    nextActivity: PhysicalActivity,
): boolean {
    if (currentActivity === nextActivity) {
        return false;
    }

    return ALLOWED_ACTIVITIES[currentActivity].includes(
        nextActivity,
    );
}

/**
 * Проверяет, выполняет ли персонаж уже указанную активность.
 */
export function isPerformingActivity(
    character: CharacterState,
    activity: PhysicalActivity,
): boolean {
    return character.currentActivity === activity;
}

/**
 * Безопасно изменяет активность персонажа.
 */
export function setCharacterActivity(
    character: CharacterState,
    nextActivity: PhysicalActivity,
): CharacterState {
    if (
        !canStartActivity(
            character.currentActivity,
            nextActivity,
        )
    ) {
        throw new Error(
            `Нельзя перейти от активности "${character.currentActivity}" к "${nextActivity}".`,
        );
    }

    return {
        ...character,
        currentActivity: nextActivity,
    };
}