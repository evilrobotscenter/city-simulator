import {
    createCharacter,
    applyActivityEnergy,
} from "./index";

console.log("=== ТЕСТЫ ФИЗИЧЕСКОЙ АКТИВНОСТИ ===");

const character = createCharacter(
    "test",
    "Тест",
    20,
);

const initialEnergy = character.needs.needs.energy;

const updated = applyActivityEnergy(
    character,
    "walking",
    60,
);

if (character.needs.needs.energy !== initialEnergy) {
    throw new Error("Исходный персонаж был изменён.");
}

if (updated.needs.needs.energy !== 88.42) {
    throw new Error("Ошибка расчёта расхода энергии.");
}

const rested = applyActivityEnergy(
    character,
    "resting",
    60,
);

if (rested.needs.needs.energy !== 92.1) {
    throw new Error("Ошибка восстановления энергии.");
}

console.log("Неизменность исходного персонажа: OK");
console.log("Расход энергии при ходьбе: OK");
console.log("Восстановление энергии при отдыхе: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");