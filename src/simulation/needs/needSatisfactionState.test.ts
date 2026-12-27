import {
    createNeedSatisfactionProfile,
    updateNeedSatisfaction,
} from "./needSatisfactionState";
import { NEED_CATALOG } from "./needCatalog";

function assert(condition: boolean, message: string): asserts condition {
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

console.log("=== ТЕСТЫ СОСТОЯНИЯ УДОВЛЕТВОРЁННОСТИ ПОТРЕБНОСТЕЙ ===");

const profile = createNeedSatisfactionProfile("npc-1");

assert(
    profile.characterId === "npc-1" &&
    Object.keys(profile.satisfaction).length === Object.keys(NEED_CATALOG).length,
    "Профиль должен содержать состояние всех потребностей.",
);
console.log("Создание полного состояния: OK");

assert(
    profile.satisfaction.hunger === NEED_CATALOG.hunger.initialSatisfaction &&
    profile.satisfaction.communication === NEED_CATALOG.communication.initialSatisfaction,
    "Начальная удовлетворённость должна браться из каталога.",
);
console.log("Начальные значения из каталога: OK");

const customized = createNeedSatisfactionProfile("npc-2", {
    hunger: 40,
    communication: 20,
});

assert(
    customized.satisfaction.hunger === 40 &&
    customized.satisfaction.communication === 20 &&
    customized.satisfaction.thirst === NEED_CATALOG.thirst.initialSatisfaction,
    "Переопределения должны применяться только к указанным потребностям.",
);
console.log("Индивидуальные начальные значения: OK");

const increased = updateNeedSatisfaction(profile, "communication", 10);

assert(
    increased.satisfaction.communication ===
    profile.satisfaction.communication + 10 &&
    profile.satisfaction.hunger === profile.satisfaction.hunger,
    "Изменение одной потребности не должно затрагивать остальные.",
);
console.log("Изменение отдельной потребности: OK");

const lowerBound = updateNeedSatisfaction(profile, "hunger", -1000);
const upperBound = updateNeedSatisfaction(profile, "thirst", 1000);

assert(
    lowerBound.satisfaction.hunger === 0 &&
    upperBound.satisfaction.thirst === 100,
    "Значения должны ограничиваться диапазоном 0–100.",
);
console.log("Ограничение диапазона: OK");

assert(
    profile.satisfaction.communication ===
    NEED_CATALOG.communication.initialSatisfaction,
    "Обновление должно создавать новое состояние без мутации исходного профиля.",
);
console.log("Отсутствие мутаций: OK");

assertThrows(
    () => createNeedSatisfactionProfile(" "),
    "Нельзя создавать состояние с пустым ID.",
);
assertThrows(
    () => createNeedSatisfactionProfile("npc-invalid", { hunger: 101 }),
    "Начальное значение выше 100 должно отклоняться.",
);
assertThrows(
    () => createNeedSatisfactionProfile("npc-invalid", { thirst: -1 }),
    "Начальное значение ниже 0 должно отклоняться.",
);
assertThrows(
    () => createNeedSatisfactionProfile(
        "npc-invalid",
        { unknownNeed: 50 } as never,
    ),
    "Неизвестная потребность должна отклоняться.",
);
assertThrows(
    () => updateNeedSatisfaction(profile, "hunger", Number.NaN),
    "Некорректное изменение должно отклоняться.",
);
console.log("Проверка некорректных входных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
