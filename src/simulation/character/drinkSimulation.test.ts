
import {
    createCharacter,
} from "./characterState";

import {
    drinkLiquid,
} from "./drinkSimulation";

console.log("=== ТЕСТЫ УПОТРЕБЛЕНИЯ ЖИДКОСТЕЙ ===");

const character = createCharacter(
    "drink-test",
    "Тестовый персонаж",
    20,
);

const bottleId = "drink-test-water-bottle-1";

console.log("Жажда до:", character.needs.needs.thirst);

console.log(
    "Вода до:",
    character.inventory.containers[0].currentVolumeMl,
);

const updatedCharacter = drinkLiquid(
    character,
    bottleId,
    250,
);

console.log(
    "Жажда после:",
    updatedCharacter.needs.needs.thirst,
);

console.log(
    "Вода после:",
    updatedCharacter.inventory.containers[0].currentVolumeMl,
);

console.log(
    "Калории:",
    updatedCharacter.nutrition.dailyCalorieIntake,
);

if (updatedCharacter.needs.needs.thirst !== 100) {
    throw new Error("Ошибка восстановления жажды.");
}

if (updatedCharacter.inventory.containers[0].currentVolumeMl !== 250) {
    throw new Error("Ошибка расхода воды.");
}

if (updatedCharacter.nutrition.dailyCalorieIntake !== 0) {
    throw new Error("Вода не должна добавлять калории.");
}

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
