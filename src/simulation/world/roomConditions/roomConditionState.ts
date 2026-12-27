import {
    getLocation,
} from "../locations";

import type {
    RoomCondition,
} from "./types";

import {
    DEFAULT_DIRTY_DISHES,
    DEFAULT_ROOM_CLEANLINESS,
    MAX_ROOM_CLEANLINESS,
    MIN_ROOM_CLEANLINESS,
} from "./types";

const roomConditions = new Map<string, RoomCondition>();

function validateCleanliness(cleanliness: number): void {
    if (
        !Number.isFinite(cleanliness) ||
        cleanliness < MIN_ROOM_CLEANLINESS ||
        cleanliness > MAX_ROOM_CLEANLINESS
    ) {
        throw new Error(
            "Чистота помещения должна находиться в диапазоне от 0 до 100.",
        );
    }
}

function validateDirtyDishesChange(change: number): void {
    if (!Number.isSafeInteger(change)) {
        throw new Error(
            "Изменение количества грязной посуды должно быть целым безопасным числом.",
        );
    }
}

/**
 * Создаёт состояние чистоты для существующего помещения.
 * Повторная регистрация запрещена, чтобы случайно не сбросить состояние.
 */
export function registerRoomCondition(
    locationId: string,
    cleanliness: number = DEFAULT_ROOM_CLEANLINESS,
): void {
    const location = getLocation(locationId);

    if (!location || location.type !== "room") {
        throw new Error(
            "Состояние помещения можно зарегистрировать только для существующего помещения.",
        );
    }

    if (roomConditions.has(locationId)) {
        throw new Error(
            `Состояние помещения "${locationId}" уже зарегистрировано.`,
        );
    }

    validateCleanliness(cleanliness);

    roomConditions.set(locationId, {
        locationId,
        cleanliness: Math.round(cleanliness * 100) / 100,
        dirtyDishes: DEFAULT_DIRTY_DISHES,
    });
}

/** Возвращает копию состояния помещения. */
export function getRoomCondition(
    locationId: string,
): RoomCondition | undefined {
    const condition = roomConditions.get(locationId);

    return condition ? { ...condition } : undefined;
}

/**
 * Изменяет чистоту помещения.
 * Положительное значение очищает помещение, отрицательное загрязняет.
 * Результат ограничивается диапазоном 0–100.
 */
export function changeRoomCleanliness(
    locationId: string,
    change: number,
): RoomCondition {
    if (!Number.isFinite(change)) {
        throw new Error(
            "Изменение чистоты должно быть конечным числом.",
        );
    }

    const condition = roomConditions.get(locationId);

    if (!condition) {
        throw new Error(
            `Состояние помещения "${locationId}" не зарегистрировано.`,
        );
    }

    const cleanliness = Math.min(
        MAX_ROOM_CLEANLINESS,
        Math.max(
            MIN_ROOM_CLEANLINESS,
            condition.cleanliness + change,
        ),
    );

    const updatedCondition: RoomCondition = {
        ...condition,
        cleanliness: Math.round(cleanliness * 100) / 100,
    };

    roomConditions.set(locationId, updatedCondition);

    return { ...updatedCondition };
}

/**
 * Изменяет количество грязной посуды в помещении.
 * Положительное значение добавляет посуду, отрицательное — убирает.
 * Количество не может стать отрицательным.
 */
export function changeRoomDirtyDishes(
    locationId: string,
    change: number,
): RoomCondition {
    validateDirtyDishesChange(change);

    const condition = roomConditions.get(locationId);

    if (!condition) {
        throw new Error(
            `Состояние помещения "${locationId}" не зарегистрировано.`,
        );
    }

    const updatedCondition: RoomCondition = {
        ...condition,
        dirtyDishes: Math.max(0, condition.dirtyDishes + change),
    };

    roomConditions.set(locationId, updatedCondition);

    return { ...updatedCondition };
}

/** Удаляет все состояния помещений, например при сбросе мира. */
export function clearRoomConditions(): void {
    roomConditions.clear();
}
