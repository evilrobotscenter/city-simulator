import {
    createIndividualNeedsProfile,
} from "./individualNeedsProfile";
import {
    createNeedSatisfactionProfile,
} from "./needSatisfactionState";
import { evaluateNeedDrives } from "./needDriveEvaluation";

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

console.log("=== ТЕСТЫ ОЦЕНКИ МОТИВАЦИОННОГО ДАВЛЕНИЯ ===");

const satisfaction = createNeedSatisfactionProfile("npc-1", {
    hunger: 20,
    thirst: 70,
    communication: 10,
    romanticIntimacy: 0,
});
const settings = createIndividualNeedsProfile("npc-1", {
    hunger: { importance: 90 },
    thirst: { importance: 100 },
    communication: { importance: 80, sensitivity: 100 },
    romanticIntimacy: { enabled: false, importance: 100 },
});

const evaluated = evaluateNeedDrives(satisfaction, settings);

assert(
    evaluated.every((item) => item.needId !== "romanticIntimacy"),
    "Выключенные потребности не должны попадать в результат.",
);
console.log("Исключение выключенных потребностей: OK");

assert(
    evaluated.length === Object.values(settings.needs).filter(
        (item) => item.enabled,
    ).length,
    "В результат должны входить все и только включённые потребности.",
);
console.log("Полнота списка активных потребностей: OK");

assert(
    evaluated[0].needId === "communication" &&
    evaluated[0].drive === 100,
    "Потребность с наибольшим рассчитанным давлением должна быть первой.",
);
console.log("Сортировка по давлению: OK");

const hunger = evaluated.find((item) => item.needId === "hunger");
assert(
    hunger?.satisfaction === 20 &&
    hunger.deficit === 80 &&
    hunger.importance === 90 &&
    hunger.sensitivity === 50 &&
    hunger.drive === 72,
    "Результат должен содержать исходные параметры и корректное давление.",
);
console.log("Состав результата и расчёт: OK");

const tied = evaluateNeedDrives(
    createNeedSatisfactionProfile("npc-tie", {
        hunger: 0,
        thirst: 0,
    }),
    createIndividualNeedsProfile("npc-tie", {
        hunger: { importance: 50 },
        thirst: { importance: 50 },
    }),
);
assert(
    tied[0].needId === "hunger" && tied[1].needId === "thirst",
    "При равном давлении должен сохраняться порядок каталога.",
);
console.log("Стабильный порядок при равенстве: OK");

assertThrows(
    () => evaluateNeedDrives(
        satisfaction,
        createIndividualNeedsProfile("npc-other"),
    ),
    "Нельзя смешивать профили разных персонажей.",
);
console.log("Проверка соответствия персонажа: OK");

const originalHunger = satisfaction.satisfaction.hunger;
const originalImportance = settings.needs.hunger.importance;
evaluateNeedDrives(satisfaction, settings);
assert(
    satisfaction.satisfaction.hunger === originalHunger &&
    settings.needs.hunger.importance === originalImportance,
    "Оценка не должна изменять входные профили.",
);
console.log("Отсутствие мутаций: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
