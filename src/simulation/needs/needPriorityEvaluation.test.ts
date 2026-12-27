import {
    createIndividualNeedsProfile,
} from "./individualNeedsProfile";
import {
    createNeedContextProfile,
} from "./needContext";
import {
    createNeedSatisfactionProfile,
} from "./needSatisfactionState";
import { evaluateNeedPriorities } from "./needPriorityEvaluation";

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

console.log("=== ТЕСТЫ ПРАКТИЧЕСКИХ ПРИОРИТЕТОВ ПОТРЕБНОСТЕЙ ===");

const satisfaction = createNeedSatisfactionProfile("npc-1", {
    hunger: 20,
    thirst: 40,
    communication: 10,
});
const settings = createIndividualNeedsProfile("npc-1", {
    hunger: { importance: 90 },
    thirst: { importance: 80 },
    communication: { importance: 70 },
    romanticIntimacy: { enabled: false },
});
const context = createNeedContextProfile("npc-1", {
    hunger: { urgency: 100, availability: 100, opportunity: 100 },
    thirst: { urgency: 50, availability: 50, opportunity: 50 },
    communication: { urgency: 0, availability: 0, opportunity: 0 },
});

const evaluated = evaluateNeedPriorities(satisfaction, settings, context);

assert(
    evaluated.length === Object.values(settings.needs).filter(
        (item) => item.enabled,
    ).length,
    "В результат должны входить все и только включённые потребности.",
);
console.log("Полнота списка включённых потребностей: OK");

assert(
    evaluated.every((item) => item.needId !== "romanticIntimacy"),
    "Выключенные потребности не должны попадать в результат.",
);
console.log("Исключение выключенных потребностей: OK");

assert(
    evaluated[0].needId === "hunger" &&
    evaluated[0].drive === 72 &&
    evaluated[0].priority === 100,
    "На первом месте должна быть потребность с наибольшим практическим приоритетом.",
);
console.log("Расчёт и сортировка практического приоритета: OK");

const thirst = evaluated.find((item) => item.needId === "thirst");
assert(
    thirst?.satisfaction === 40 &&
    thirst.deficit === 60 &&
    thirst.importance === 80 &&
    thirst.sensitivity === 50 &&
    thirst.drive === 48 &&
    thirst.priority === 48,
    "Результат должен содержать исходные параметры, давление и итоговый приоритет.",
);
console.log("Состав результата и нейтральный контекст: OK");

const communication = evaluated.find(
    (item) => item.needId === "communication",
);
assert(
    communication !== undefined &&
    communication.priority === communication.drive * 0.5,
    "Нулевой контекст должен снижать практический приоритет вдвое, но не обнулять его.",
);
console.log("Влияние неблагоприятного контекста: OK");

const tied = evaluateNeedPriorities(
    createNeedSatisfactionProfile("npc-tie", {
        hunger: 0,
        thirst: 0,
    }),
    createIndividualNeedsProfile("npc-tie", {
        hunger: { importance: 50 },
        thirst: { importance: 50 },
    }),
    createNeedContextProfile("npc-tie"),
);
assert(
    tied[0].needId === "hunger" && tied[1].needId === "thirst",
    "При равном приоритете должен сохраняться порядок каталога.",
);
console.log("Стабильный порядок при равенстве: OK");

assertThrows(
    () => evaluateNeedPriorities(
        satisfaction,
        settings,
        createNeedContextProfile("npc-other"),
    ),
    "Нельзя смешивать профили разных персонажей.",
);
console.log("Проверка соответствия персонажа: OK");

const incompleteContext = createNeedContextProfile("npc-1") as {
    characterId: string;
    needs: Record<string, { urgency: number; availability: number; opportunity: number }>;
};
delete incompleteContext.needs.hunger;
assertThrows(
    () => evaluateNeedPriorities(
        satisfaction,
        settings,
        incompleteContext as never,
    ),
    "Отсутствующие контекстные факторы должны приводить к понятной ошибке.",
);
console.log("Проверка полноты контекста: OK");

assertThrows(
    () => evaluateNeedPriorities(
        createNeedSatisfactionProfile("npc-invalid"),
        createIndividualNeedsProfile("npc-invalid"),
        createNeedContextProfile("npc-invalid", {
            hunger: { urgency: 150 },
        }),
    ),
    "Некорректные контекстные значения должны отклоняться.",
);
console.log("Проверка некорректных контекстных значений: OK");

const originalHunger = satisfaction.satisfaction.hunger;
const originalImportance = settings.needs.hunger.importance;
const originalUrgency = context.needs.hunger.urgency;
const mutationCheck = evaluateNeedPriorities(satisfaction, settings, context);
mutationCheck[0].context.urgency = 0;
assert(
    satisfaction.satisfaction.hunger === originalHunger &&
    settings.needs.hunger.importance === originalImportance &&
    context.needs.hunger.urgency === originalUrgency,
    "Оценка и изменение возвращённого результата не должны менять входные профили.",
);
console.log("Отсутствие мутаций входных профилей: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
