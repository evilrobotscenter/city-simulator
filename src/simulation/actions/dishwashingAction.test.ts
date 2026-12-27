import {
    washDishes,
} from "./gameActions";

import {
    calculateDishwashingDuration,
    getPlayerCharacter,
    resetPlayerCharacter,
} from "../character";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import {
    registerLocation,
    getLocation,
} from "../world/locations";

import {
    registerLocationConnection,
} from "../world/connections";

import {
    moveCharacter,
} from "../world/movement";

import {
    changeRoomDirtyDishes,
    getRoomCondition,
    registerRoomCondition,
} from "../world/roomConditions";


function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}


function resetTestState(): void {
    resetPlayerCharacter();

    initializeGameTime(
        { year: 2026, month: 1, day: 1 },
        { hour: 8, minute: 0 },
    );
}


function prepareKitchen(dirtyDishes: number): void {
    if (!getLocation("dishwashing_test_kitchen")) {
        registerLocation({
            id: "dishwashing_test_kitchen",
            name: "Кухня для теста мытья посуды",
            description: "Тестовое помещение.",
            type: "room",
            parentLocationId: "harbor",
            accessible: true,
            purpose: "kitchen",
        });

        registerLocationConnection({
            fromLocationId: "harbor",
            toLocationId: "dishwashing_test_kitchen",
            bidirectional: true,
            distanceMeters: 10,
        });
    }

    const currentCondition = getRoomCondition(
        "dishwashing_test_kitchen",
    );

    if (!currentCondition) {
        registerRoomCondition("dishwashing_test_kitchen");
    } else if (currentCondition.dirtyDishes > 0) {
        // Возвращаем весь запас в чистое состояние перед новым сценарием.
        changeRoomDirtyDishes(
            "dishwashing_test_kitchen",
            -currentCondition.dirtyDishes,
        );
    }

    if (dirtyDishes > 0) {
        changeRoomDirtyDishes(
            "dishwashing_test_kitchen",
            dirtyDishes,
        );
    }

    const movement = moveCharacter(
        "player",
        "dishwashing_test_kitchen",
    );

    assert(
        movement.success,
        "Героиня должна переместиться на тестовую кухню.",
    );
}


function testDishwashingOutsideKitchenIsRejected(): void {
    console.log("\n--- Запрет мытья посуды вне кухни ---");

    resetTestState();

    const initialCharacter = getPlayerCharacter();
    const initialTime = getGameTimeState().clock.totalMinutes;

    washDishes();

    const character = getPlayerCharacter();

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "Вне кухни игровое время не должно продвигаться.",
    );

    assert(
        character.needs.needs.energy === initialCharacter.needs.needs.energy,
        "Вне кухни энергия не должна расходоваться.",
    );

    assert(
        character.currentActivity === "standing",
        "Вне кухни активность не должна изменяться.",
    );

    console.log("Отказ вне кухни без расхода ресурсов: OK");
}


function testNoDirtyDishes(): void {
    console.log("\n--- Отказ при отсутствии грязной посуды ---");

    resetTestState();
    prepareKitchen(0);

    const initialCharacter = getPlayerCharacter();
    const initialTime = getGameTimeState().clock.totalMinutes;

    washDishes();

    const character = getPlayerCharacter();

    assert(
        getGameTimeState().clock.totalMinutes === initialTime,
        "При отсутствии грязной посуды время не должно продвигаться.",
    );

    assert(
        character.needs.needs.energy === initialCharacter.needs.needs.energy,
        "При отсутствии грязной посуды энергия не должна расходоваться.",
    );

    assert(
        getRoomCondition("dishwashing_test_kitchen")?.dirtyDishes === 0,
        "Количество грязной посуды должно остаться равным нулю.",
    );

    console.log("Отказ без грязной посуды и без расхода ресурсов: OK");
}


function testDishwashingBatchLimit(): void {
    console.log("\n--- Ограничение партии мытья ---");

    resetTestState();
    prepareKitchen(5);

    const initialCharacter = getPlayerCharacter();
    const initialCondition = getRoomCondition(
        "dishwashing_test_kitchen",
    );

    if (!initialCondition) {
        throw new Error(
            "ТЕСТ НЕ ПРОЙДЕН: состояние тестовой кухни должно существовать.",
        );
    }

    const initialTime = getGameTimeState().clock.totalMinutes;

    const expectedDuration = calculateDishwashingDuration(
        3,
        initialCharacter.needs.needs.energy,
        initialCharacter.physicalFatigue,
    );

    washDishes();

    const character = getPlayerCharacter();
    const updatedCondition = getRoomCondition(
        "dishwashing_test_kitchen",
    );

    if (!updatedCondition) {
        throw new Error(
            "ТЕСТ НЕ ПРОЙДЕН: состояние тестовой кухни должно сохраниться.",
        );
    }

    const elapsedTime =
        getGameTimeState().clock.totalMinutes - initialTime;

    assert(
        elapsedTime === expectedDuration,
        "Время должно рассчитываться для партии из трёх единиц посуды.",
    );

    assert(
        updatedCondition.dirtyDishes === 2,
        "После одного действия две из пяти грязных единиц должны остаться грязными.",
    );

    assert(
        updatedCondition.cleanDishes === initialCondition.cleanDishes + 3,
        "Три вымытые единицы должны вернуться в чистый запас.",
    );

    assert(
        updatedCondition.cleanDishes + updatedCondition.dirtyDishes ===
            initialCondition.cleanDishes + initialCondition.dirtyDishes,
        "Общее количество посуды не должно измениться.",
    );

    assert(
        character.needs.needs.energy < initialCharacter.needs.needs.energy,
        "Во время мытья посуды должна расходоваться обычная энергия.",
    );

    assert(
        character.currentActivity === "standing",
        "После мытья посуды героиня должна вернуться к стоянию.",
    );

    console.log("Мытьё не более трёх единиц: OK");
    console.log("Остаток грязной посуды сохраняется: OK");
    console.log("Общее количество посуды не меняется: OK");
    console.log("Продвижение времени и расход энергии: OK");
    console.log("Возврат к стоянию: OK");
}


function runDishwashingActionTests(): void {
    console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ МЫТЬЯ ПОСУДЫ ===");

    testDishwashingOutsideKitchenIsRejected();
    testNoDirtyDishes();
    testDishwashingBatchLimit();

    console.log("\n=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}


runDishwashingActionTests();
