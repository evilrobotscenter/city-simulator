
import {
    initializeWorld,
    resetWorld,
} from "./initialWorld";

import {
    getLocation,
    getAllLocations,
    clearLocations,
} from "./locations";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

console.log("=== ТЕСТЫ НАЧАЛЬНОГО МИРА ===");

clearLocations();
resetWorld();

initializeWorld();

assert(
    getAllLocations().length === 7,
    "Начальный мир должен содержать семь локаций.",
);

console.log("Создание портовых локаций: OK");

assert(
    getLocation("harbor_district")?.type === "district",
    "Портовый район не создан.",
);

console.log("Создание портового района: OK");

assert(
    getLocation("harbor")?.parentLocationId === "harbor_district",
    "Морской терминал должен находиться в портовом районе.",
);

console.log("Расположение терминала: OK");

assert(
    getLocation("harbor_waiting_hall")?.parentLocationId === "harbor",
    "Зал ожидания должен находиться в терминале.",
);

console.log("Вложенность помещений: OK");

assert(
    getLocation("harbor_square")?.parentLocationId === "harbor_district",
    "Портовая площадь должна находиться в портовом районе.",
);

console.log("Открытые территории: OK");

initializeWorld();

assert(
    getAllLocations().length === 7,
    "Повторная инициализация создала дубликаты.",
);

console.log("Защита от повторной инициализации: OK");

resetWorld();

assert(
    getAllLocations().length === 0,
    "Сброс должен полностью очищать мир.",
);

console.log("Полная очистка мира: OK");

initializeWorld();

assert(
    getAllLocations().length === 7,
    "После сброса мир должен создаваться заново.",
);

console.log("Повторное создание мира: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
