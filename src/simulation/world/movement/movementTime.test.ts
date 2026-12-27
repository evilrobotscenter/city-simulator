import {
    calculateMovementTime,
    DEFAULT_WALKING_SPEED_KMH,
} from "./movementTime";

function assertEqual(
    actual: number,
    expected: number,
    message: string,
): void {
    if (actual !== expected) {
        throw new Error(
            `${message}: ожидалось ${expected}, получено ${actual}`,
        );
    }

    console.log(`${message}: OK`);
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    if (!thrown) {
        throw new Error(`${message}: ошибка не возникла`);
    }

    console.log(`${message}: OK`);
}

console.log("=== ТЕСТЫ РАСЧЁТА ВРЕМЕНИ ПЕРЕМЕЩЕНИЯ ===");

assertEqual(
    DEFAULT_WALKING_SPEED_KMH,
    5,
    "Стандартная скорость ходьбы",
);

assertEqual(
    calculateMovementTime(1000),
    12,
    "Перемещение на 1 км",
);

assertEqual(
    calculateMovementTime(500),
    6,
    "Перемещение на 500 метров",
);

assertEqual(
    calculateMovementTime(100),
    2,
    "Округление времени вверх",
);

assertEqual(
    calculateMovementTime(0),
    0,
    "Нулевое расстояние",
);

assertEqual(
    calculateMovementTime(1000, 10),
    6,
    "Расчёт с повышенной скоростью",
);

assertThrows(
    () => calculateMovementTime(-100),
    "Запрет отрицательного расстояния",
);

assertThrows(
    () => calculateMovementTime(100, 0),
    "Запрет нулевой скорости",
);

assertThrows(
    () => calculateMovementTime(Number.NaN),
    "Защита от некорректного расстояния",
);

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");