
import {
    getTrainingDisciplineEffects,
    TRAINING_DISCIPLINE_EFFECTS,
} from "./trainingDisciplineCalculations";

import type {
    TrainingDiscipline,
} from "./trainingTypes";

console.log("=== ТЕСТЫ НАПРАВЛЕНИЙ ТРЕНИРОВОК ===");

const disciplines: TrainingDiscipline[] = [
    "cardio",
    "strength",
    "bodyweight",
    "martial_arts",
];

// У каждого направления должны быть все коэффициенты.
for (const discipline of disciplines) {
    const effects =
        getTrainingDisciplineEffects(discipline);

    for (const value of Object.values(effects)) {
        if (value < 0 || value > 1) {
            throw new Error(
                `Некорректный коэффициент: ${discipline}`,
            );
        }
    }
}

// Кардио лучше всего развивает выносливость.
if (
    TRAINING_DISCIPLINE_EFFECTS.cardio.endurance !== 1
) {
    throw new Error("Ошибка развития выносливости от кардио.");
}

// Силовые лучше всего развивают силу.
if (
    TRAINING_DISCIPLINE_EFFECTS.strength.strength !== 1
) {
    throw new Error("Ошибка развития силы от силовых.");
}

// Силовые развивают мышечную массу.
if (
    TRAINING_DISCIPLINE_EFFECTS.strength.muscleMass <=
    TRAINING_DISCIPLINE_EFFECTS.cardio.muscleMass
) {
    throw new Error("Ошибка развития мышечной массы.");
}

// Единоборства развивают физическую форму.
if (
    TRAINING_DISCIPLINE_EFFECTS.martial_arts.fitness < 0.8
) {
    throw new Error("Ошибка развития формы от единоборств.");
}

// Изменение возвращённого объекта не должно менять настройки.
const effects = getTrainingDisciplineEffects("strength");
effects.strength = 0;

if (
    getTrainingDisciplineEffects("strength").strength !== 1
) {
    throw new Error("Исходные настройки были изменены.");
}

console.log("Коэффициенты всех направлений: OK");
console.log("Развитие выносливости: OK");
console.log("Развитие силы: OK");
console.log("Развитие мышечной массы: OK");
console.log("Развитие физической формы: OK");
console.log("Защита исходных настроек: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
