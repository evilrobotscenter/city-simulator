/**
 * Динамическое состояние отдельного помещения.
 *
 * Чистота и посуда меняются во время игры и хранятся отдельно
 * от статического описания локации.
 */
export interface RoomCondition {
    locationId: string;
    cleanliness: number;
    /** Количество чистых единиц посуды на кухне. */
    cleanDishes: number;
    /** Количество грязных единиц посуды на кухне. */
    dirtyDishes: number;
    /** Общая вместимость запаса посуды помещения. */
    dishCapacity: number;
}

/** Минимальная и максимальная чистота помещения. */
export const MIN_ROOM_CLEANLINESS = 0;
export const MAX_ROOM_CLEANLINESS = 100;

/** Чистота нового помещения по умолчанию. */
export const DEFAULT_ROOM_CLEANLINESS = 100;

/** Общий запас посуды новой кухни. */
export const DEFAULT_DISH_CAPACITY = 12;

/** В новом помещении вся посуда чистая. */
export const DEFAULT_CLEAN_DISHES = DEFAULT_DISH_CAPACITY;

/** В новом помещении нет грязной посуды. */
export const DEFAULT_DIRTY_DISHES = 0;

/** За одно действие разрешено вымыть не более трёх единиц посуды. */
export const MAX_DISHES_PER_WASH = 3;
