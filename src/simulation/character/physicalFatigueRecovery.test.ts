import {
    calculatePhysicalFatigueRecovery,
} from "./physicalFatigueRecovery";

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
        throw new Error(message);
    }

    console.log(`${message}: OK`);
}

console.log("=== ТЕСТЫ ВОССТАНОВЛЕНИЯ ФИЗИОЛОГИЧЕСКОЙ УСТАЛОСТИ ===");

// Отдых
assertEqual(
    calculatePhysicalFatigueRecovery("resting", 60),
    2,
    "Восстановление за час отдыха",
);

// Сон на разных поверхностях
assertEqual(
    calculatePhysicalFatigueRecovery("sleeping", 60, "bed"),
    6,
    "Восстановление за час сна в кровати",
);

assertEqual(
    calculatePhysicalFatigueRecovery("sleeping", 60, "sofa"),
    4.5,
    "Восстановление за час сна на диване",
);

assertEqual(
    calculatePhysicalFatigueRecovery("sleeping", 60, "floor"),
    3,
    "Восстановление за час сна на полу",
);

// Продолжительность
assertEqual(
    calculatePhysicalFatigueRecovery("resting", 30),
    1,
    "Восстановление за 30 минут отдыха",
);

assertEqual(
    calculatePhysicalFatigueRecovery("sleeping", 480, "bed"),
    48,
    "Восстановление за 8 часов сна",
);

// Активности без восстановления
assertEqual(
    calculatePhysicalFatigueRecovery("walking", 60),
    0,
    "Отсутствие восстановления при ходьбе",
);

assertEqual(
    calculatePhysicalFatigueRecovery("training", 60),
    0,
    "Отсутствие восстановления во время тренировки",
);

// Проверка некорректной продолжительности
assertThrows(
    () => calculatePhysicalFatigueRecovery("resting", -10),
    "Отклонение отрицательной продолжительности",
);

assertThrows(
    () => calculatePhysicalFatigueRecovery("resting", 10.5),
    "Отклонение дробной продолжительности",
);

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");