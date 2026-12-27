import {
    calculateNeedDrive,
} from "./needDrive";

import type {
    IndividualNeedSettings,
} from "./individualNeedsProfile";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(action: () => void, message: string): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

function createSettings(
    overrides: Partial<IndividualNeedSettings> = {},
): IndividualNeedSettings {
    return {
        enabled: true,
        importance: 100,
        sensitivity: 50,
        ...overrides,
    };
}

console.log("=== ТЕСТЫ МОТИВАЦИОННОГО ДАВЛЕНИЯ ПОТРЕБНОСТЕЙ ===");

assert(
    calculateNeedDrive(100, createSettings()) === 0,
    "Полностью удовлетворённая потребность не должна создавать давление.",
);
console.log("Нулевой дефицит: OK");

assert(
    calculateNeedDrive(40, createSettings({ importance: 80 })) === 48,
    "При удовлетворённости 40, важности 80 и нейтральной чувствительности давление должно быть 48.",
);
console.log("Расчёт базового давления: OK");

assert(
    calculateNeedDrive(0, createSettings()) === 100,
    "Полный дефицит при максимальной важности и нейтральной чувствительности должен давать 100.",
);
console.log("Максимальный дефицит: OK");

assert(
    calculateNeedDrive(0, createSettings({ importance: 0 })) === 0,
    "Нулевая важность должна полностью устранять мотивационное давление.",
);
console.log("Нулевая важность: OK");

assert(
    calculateNeedDrive(0, createSettings({ sensitivity: 0 })) === 0,
    "Нулевая чувствительность должна полностью устранять мотивационное давление.",
);
console.log("Нулевая чувствительность: OK");

assert(
    calculateNeedDrive(0, createSettings({ sensitivity: 100 })) === 100,
    "Удвоенная чувствительность не должна позволять результату превысить 100.",
);
assert(
    calculateNeedDrive(50, createSettings({ sensitivity: 100 })) === 100,
    "Результат должен ограничиваться сверху значением 100.",
);
console.log("Повышенная чувствительность и верхняя граница: OK");

assert(
    calculateNeedDrive(20, createSettings({ enabled: false })) === 0,
    "Выключенная потребность не должна создавать мотивационное давление.",
);
console.log("Выключенная потребность: OK");

const firstSettings = createSettings({
    importance: 80,
    sensitivity: 50,
});
const secondSettings = createSettings({
    importance: 20,
    sensitivity: 100,
});
const firstDrive = calculateNeedDrive(50, firstSettings);
const secondDrive = calculateNeedDrive(50, secondSettings);

assert(
    firstDrive === 40 &&
    secondDrive === 20 &&
    firstSettings.importance === 80 &&
    secondSettings.importance === 20,
    "Расчёты разных настроек должны быть независимыми и не менять исходные данные.",
);
console.log("Независимость вычислений и отсутствие мутаций: OK");

assertThrows(
    () => calculateNeedDrive(-1, createSettings()),
    "Удовлетворённость ниже 0 должна отклоняться.",
);
assertThrows(
    () => calculateNeedDrive(101, createSettings()),
    "Удовлетворённость выше 100 должна отклоняться.",
);
assertThrows(
    () => calculateNeedDrive(Number.NaN, createSettings()),
    "Некорректная удовлетворённость должна отклоняться.",
);
assertThrows(
    () => calculateNeedDrive(50, createSettings({ importance: 101 })),
    "Важность выше 100 должна отклоняться.",
);
assertThrows(
    () => calculateNeedDrive(50, createSettings({ sensitivity: -1 })),
    "Чувствительность ниже 0 должна отклоняться.",
);
console.log("Проверка границ и некорректных входных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
