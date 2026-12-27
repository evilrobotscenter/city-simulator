import {
    getLocation,
} from "../locations";

import type {
    RoomCondition,
} from "./types";

import {
    DEFAULT_CLEAN_DISHES,
    DEFAULT_DISH_CAPACITY,
    DEFAULT_DIRTY_DISHES,
    DEFAULT_ROOM_CLEANLINESS,
    MAX_DISHES_PER_WASH,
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

function validateDishQuantity(quantity: number): void {
    if (!Number.isSafeInteger(quantity)) {
        throw new Error(
            "Количество посуды должно быть целым безопасным числом.",
        );
    }
}

/**
 * Создаёт состояние для существующего помещения.
 * Повторная регистрация запрещена, чтобы не сбросить прогресс.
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
        cleanDishes: DEFAULT_CLEAN_DISHES,
        dirtyDishes: DEFAULT_DIRTY_DISHES,
        dishCapacity: DEFAULT_DISH_CAPACITY,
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
        Math.max(MIN_ROOM_CLEANLINESS, condition.cleanliness + change),
    );

    const updatedCondition: RoomCondition = {
        ...condition,
        cleanliness: Math.round(cleanliness * 100) / 100,
    };

    roomConditions.set(locationId, updatedCondition);

    return { ...updatedCondition };
}

/**
 * Переводит посуду из чистой в грязную или обратно.
 * Общий запас посуды при этом всегда остаётся неизменным.
 *
 * Это низкоуровневая операция состояния; ограничение в три единицы
 * применяется отдельным действием мытья посуды.
 */
export function changeRoomDirtyDishes(
    locationId: string,
    change: number,
): RoomCondition {
    validateDishQuantity(change);

    const condition = roomConditions.get(locationId);

    if (!condition) {
        throw new Error(
            `Состояние помещения "${locationId}" не зарегистрировано.`,
        );
    }

    if (change > condition.cleanDishes) {
        throw new Error("На кухне недостаточно чистой посуды.");
    }

    const dirtyDishes = change >= 0
        ? condition.dirtyDishes + change
        : Math.max(0, condition.dirtyDishes + change);

    const actualChange = dirtyDishes - condition.dirtyDishes;

    const updatedCondition: RoomCondition = {
        ...condition,
        cleanDishes: condition.cleanDishes - actualChange,
        dirtyDishes,
    };

    roomConditions.set(locationId, updatedCondition);

    return { ...updatedCondition };
}

/** Использует одну чистую единицу посуды. */
export function useCleanDish(locationId: string): RoomCondition {
    return changeRoomDirtyDishes(locationId, 1);
}

/**
 * Моет не более MAX_DISHES_PER_WASH единиц за одно действие.
 * Возвращает обновлённое состояние кухни.
 */
export function washDirtyDishes(
    locationId: string,
    requestedQuantity: number = MAX_DISHES_PER_WASH,
): RoomCondition {
    validateDishQuantity(requestedQuantity);

    if (requestedQuantity < 0) {
        throw new Error("Количество посуды для мытья не может быть отрицательным.");
    }

    const condition = roomConditions.get(locationId);

    if (!condition) {
        throw new Error(
            `Состояние помещения "${locationId}" не зарегистрировано.`,
        );
    }

    const quantityToWash = Math.min(
        requestedQuantity,
        MAX_DISHES_PER_WASH,
        condition.dirtyDishes,
    );

    return changeRoomDirtyDishes(locationId, -quantityToWash);
}

/** Удаляет все состояния помещений, например при сбросе мира. */
export function clearRoomConditions(): void {
    roomConditions.clear();
}
