
import {
    movePlayerAlongRoute,
} from "./playerMovement";

import {
    calculateMovementTime,
} from "../world/movement";

import {
    initializeGameTime,
    getGameTimeState,
} from "../time/store";

import {
    resetPlayerCharacter,
    getPlayerCharacter,
    updatePlayerCharacter,
} from "../character";

import {
    registerLocation,
} from "../world/locations";

import {
    registerLocationConnection,
} from "../world/connections";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

function getCurrentMinutes(): number {
    const time = getGameTimeState().clock.time;

    return time.hour * 60 + time.minute;
}

function resetTestState(): void {
    resetPlayerCharacter();

    initializeGameTime(
        {
            year: 2026,
            month: 1,
            day: 1,
        },
        {
            hour: 8,
            minute: 0,
        },
    );
}

/**
 * Создаёт дальнюю тестовую локацию,
 * соединённую с портом переходом в 1000 метров.
 */
function registerMovementTestDestination(): void {
    registerLocation({
        id: "movement_test_destination",
        name: "Тестовая дальняя локация",
        description: "Локация для проверки скорости передвижения.",
        type: "street",
        parentLocationId: "harbor",
        accessible: true,
    });

    registerLocationConnection({
        fromLocationId: "harbor",
        toLocationId: "movement_test_destination",
        distanceMeters: 1000,
        bidirectional: true,
    });
}

function testSuccessfulMovementAdvancesTime(): void {
    resetTestState();

    const result = movePlayerAlongRoute(
        "harbor_waiting_hall",
    );

    assert(
        result.success,
        "Перемещение в зал ожидания должно быть успешным.",
    );

    assert(
        result.durationMinutes === 1,
        "Перемещение на 15 метров должно занимать 1 минуту.",
    );

    assert(
        getCurrentMinutes() === 481,
        "После перемещения игровое время должно увеличиться на 1 минуту.",
    );

    console.log("Успешное перемещение и расход времени: OK");
}

function testFailedMovementDoesNotAdvanceTime(): void {
    resetTestState();

    const initialMinutes = getCurrentMinutes();

    const result = movePlayerAlongRoute("harbor");

    assert(
        !result.success,
        "Перемещение в текущую локацию должно завершиться неудачей.",
    );

    assert(
        getCurrentMinutes() === initialMinutes,
        "При неудачном перемещении время не должно изменяться.",
    );

    console.log("Неудачное перемещение без расхода времени: OK");
}

function testMovementAlongLongRoute(): void {
    resetTestState();

    const result = movePlayerAlongRoute(
        "harbor_promenade",
    );

    assert(
        result.success,
        "Первый участок длинного маршрута должен быть пройден.",
    );

    assert(
        result.toLocationId === "harbor_square",
        "Первым пунктом маршрута должна быть портовая площадь.",
    );

    assert(
        getCurrentMinutes() === 481,
        "После первого участка маршрута должно пройти 1 минута.",
    );

    console.log("Перемещение по длинному маршруту: OK");
}

function testMovementModes(): void {
    const distanceMeters = 1000;

    const walkingTime = calculateMovementTime(
        distanceMeters,
        "walking",
    );

    const runningTime = calculateMovementTime(
        distanceMeters,
        "running",
    );

    const bicycleTime = calculateMovementTime(
        distanceMeters,
        "bicycle",
    );

    assert(
        walkingTime === 12,
        "Ходьба на 1 км должна занимать 12 минут.",
    );

    assert(
        runningTime === 6,
        "Бег на 1 км должен занимать 6 минут.",
    );

    assert(
        bicycleTime === 4,
        "Велосипед на 1 км должен занимать 4 минуты.",
    );

    assert(
        walkingTime > runningTime &&
        runningTime > bicycleTime,
        "Велосипед должен быть быстрее бега, а бег — быстрее ходьбы.",
    );

    console.log("Разница между способами передвижения: OK");
}

function testPlayerMovementModes(): void {
    const modes = [
        {
            mode: "walking" as const,
            expectedMinutes: 12,
            expectedGameMinutes: 492,
        },
        {
            mode: "running" as const,
            expectedMinutes: 6,
            expectedGameMinutes: 486,
        },
        {
            mode: "bicycle" as const,
            expectedMinutes: 4,
            expectedGameMinutes: 484,
        },
    ];

    const energyResults: Record<string, number> = {};

    for (const testCase of modes) {
        resetTestState();

        const result = movePlayerAlongRoute(
            "movement_test_destination",
            testCase.mode,
        );

        assert(
            result.success,
            `Перемещение способом ${testCase.mode} должно быть успешным.`,
        );

        const character = getPlayerCharacter();

        energyResults[testCase.mode] =
            character.needs.needs.energy;

        assert(
            result.durationMinutes === testCase.expectedMinutes,
            `Неверная продолжительность перемещения способом ${testCase.mode}.`,
        );

        assert(
            getCurrentMinutes() === testCase.expectedGameMinutes,
            `Неверное игровое время после перемещения способом ${testCase.mode}.`,
        );

        assert(
            character.currentActivity === "standing",
            "После перемещения персонаж должен вернуться в standing.",
        );
    }

    assert(
        energyResults.walking < 90,
        "Ходьба должна расходовать энергию.",
    );

    assert(
        energyResults.running < energyResults.walking,
        "Бег должен расходовать больше энергии, чем ходьба.",
    );

    assert(
        energyResults.bicycle > energyResults.running,
        "Велосипед должен расходовать меньше энергии, чем бег.",
    );

    console.log("Интеграция способов передвижения на 1 км: OK");
    console.log("Расход энергии при разных способах передвижения: OK");
}

/**
 * Проверяет влияние накопленной физиологической усталости
 * на реальное перемещение игрока и продвижение игрового времени.
 */
function testMovementWithPhysicalFatigue(): void {
    const modes = [
        {
            mode: "walking" as const,
            tiredMinutes: 13,
        },
        {
            mode: "running" as const,
            tiredMinutes: 9,
        },
        {
            mode: "bicycle" as const,
            tiredMinutes: 5,
        },
    ];

    for (const testCase of modes) {
        resetTestState();

        const character = getPlayerCharacter();

        updatePlayerCharacter({
            ...character,
            physicalFatigue: 100,
        });

        const result = movePlayerAlongRoute(
            "movement_test_destination",
            testCase.mode,
        );

        assert(
            result.success,
            `Перемещение ${testCase.mode} при усталости должно быть успешным.`,
        );

        assert(
            result.durationMinutes === testCase.tiredMinutes,
            `Неверное время перемещения ${testCase.mode} при усталости.`,
        );

        assert(
            getCurrentMinutes() === 480 + testCase.tiredMinutes,
            `Игровое время не соответствует длительности перемещения ${testCase.mode}.`,
        );

        const updatedCharacter = getPlayerCharacter();

        assert(
            updatedCharacter.physicalFatigue === 100,
            "Перемещение не должно само по себе уменьшать накопленную усталость.",
        );

        assert(
            updatedCharacter.currentActivity === "standing",
            "После перемещения персонаж должен вернуться в standing.",
        );
    }

    console.log("Влияние физиологической усталости на перемещение: OK");
    console.log("Продвижение времени с учётом усталости: OK");
    console.log("Сохранение усталости после перемещения: OK");
    console.log("Возврат к standing после перемещения: OK");
}

/**
 * Проверяет совместное влияние низкой энергии
 * и накопленной физиологической усталости.
 */
function testMovementWithCombinedFatigue(): void {
    resetTestState();

    const character = getPlayerCharacter();

    updatePlayerCharacter({
        ...character,
        physicalFatigue: 100,
        needs: {
            ...character.needs,
            needs: {
                ...character.needs.needs,
                energy: 20,
            },
        },
    });

    const result = movePlayerAlongRoute(
        "movement_test_destination",
        "running",
    );

    assert(
        result.success,
        "Перемещение при одновременной усталости должно быть успешным.",
    );

    if (result.durationMinutes === undefined) {
        throw new Error(
            "Продолжительность перемещения не определена.",
        );
    }

    const durationMinutes: number = result.durationMinutes;

    assert(
        durationMinutes > 9,
        "Совместное влияние низкой энергии и физиологической усталости должно замедлять бег сильнее, чем одна физиологическая усталость.",
    );

    assert(
        getCurrentMinutes() === 480 + durationMinutes,
        "Игровое время должно учитывать совместное влияние факторов.",
    );

    console.log(
        "Совместное влияние энергии и физиологической усталости: OK",
    );
}

// Регистрируем тестовую локацию один раз.
registerMovementTestDestination();

// Запускаем проверки.
testPlayerMovementModes();
testSuccessfulMovementAdvancesTime();
testFailedMovementDoesNotAdvanceTime();
testMovementAlongLongRoute();
testMovementModes();
testMovementWithPhysicalFatigue();
testMovementWithCombinedFatigue();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
