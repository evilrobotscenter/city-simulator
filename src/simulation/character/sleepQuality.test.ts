
import {
    calculateSleepQuality,
    calculateEnergyRecovery,
} from "./sleepQuality";

console.log("=== ТЕСТЫ КАЧЕСТВА СНА ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

const bed = calculateSleepQuality("bed");
const sofa = calculateSleepQuality("sofa");
const floor = calculateSleepQuality("floor");

assert(
    calculateEnergyRecovery(8, bed) === 40,
    "Кровать должна восстанавливать 40 энергии за 8 часов.",
);

console.log("Сон на кровати: OK");

assert(
    calculateEnergyRecovery(8, sofa) === 30,
    "Диван должен восстанавливать 30 энергии за 8 часов.",
);

console.log("Сон на диване: OK");

assert(
    calculateEnergyRecovery(8, floor) === 20,
    "Пол должен восстанавливать 20 энергии за 8 часов.",
);

console.log("Сон на полу: OK");

assert(
    calculateEnergyRecovery(4, bed) === 20,
    "Проверка восстановления за 4 часа не пройдена.",
);

console.log("Расчёт продолжительности: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
