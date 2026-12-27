import {
    createMotivationConflictContextFactor,
    createMotivationConflictContextFactorSet,
} from "./motivationConflictContext";
import {
    applyMotivationConflictContext,
} from "./motivationConflictContextEvaluation";
import type { EvaluatedMotivationConflict } from "./motivationConflictEvaluation";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(message);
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

console.log("=== ТЕСТЫ КОНТЕКСТНЫХ ФАКТОРОВ КОНФЛИКТОВ МОТИВАЦИЙ ===");

const factors = createMotivationConflictContextFactorSet([
    {
        id: "promotion-pressure",
        conflictRuleId: "career-family",
        impact: 40,
        description: "Повышение увеличило рабочую нагрузку.",
    },
    {
        id: "family-support",
        conflictRuleId: "career-family",
        impact: -10,
        description: "Партнёр взял часть домашних обязанностей.",
    },
    {
        id: "new-job",
        conflictRuleId: "career-leisure",
        impact: -30,
        description: "Новая работа оставляет больше свободного времени.",
    },
]);
assert(factors.length === 3, "Набор должен содержать все три фактора.");
console.log("Создание и проверка набора факторов: OK");

const single = createMotivationConflictContextFactor({
    id: "test-factor",
    conflictRuleId: "career-family",
    impact: 25,
    description: "Тестовый фактор.",
});
assert(single.impact === 25, "Фактор должен сохранять своё влияние.");
console.log("Создание отдельного фактора: OK");

const conflicts: EvaluatedMotivationConflict[] = [
    {
        ruleId: "career-family",
        motivationA: "career",
        motivationB: "family",
        importanceA: 90,
        importanceB: 80,
        baseTension: 70,
        intensity: 60,
    },
    {
        ruleId: "career-leisure",
        motivationA: "career",
        motivationB: "leisure",
        importanceA: 70,
        importanceB: 60,
        baseTension: 50,
        intensity: 40,
    },
];

const result = applyMotivationConflictContext(conflicts, factors);
const familyConflict = result.find((item) => item.ruleId === "career-family");
const leisureConflict = result.find((item) => item.ruleId === "career-leisure");

assert(familyConflict !== undefined, "Конфликт карьеры и семьи должен присутствовать.");
assert(
    familyConflict.contextImpact === 30,
    "Влияния факторов одной пары должны складываться.",
);
assert(
    familyConflict.contextualIntensity === 78,
    "Контекст должен увеличить интенсивность 60 на 30 процентов.",
);
assert(
    familyConflict.contextFactors.length === 2,
    "В результате должны сохраняться оба применённых фактора.",
);
assert(
    leisureConflict !== undefined && leisureConflict.contextualIntensity === 28,
    "Отрицательный фактор должен ослабить конфликт.",
);
assert(
    result[0].ruleId === "career-family",
    "Результат должен сортироваться по контекстной интенсивности.",
);
console.log("Усиление, ослабление и сортировка конфликтов: OK");

const capped = applyMotivationConflictContext(conflicts, [
    {
        id: "huge-pressure",
        conflictRuleId: "career-family",
        impact: 100,
        description: "Максимальное усиление.",
    },
    {
        id: "extra-pressure",
        conflictRuleId: "career-family",
        impact: 100,
        description: "Дополнительное усиление.",
    },
]);
const cappedConflict = capped.find((item) => item.ruleId === "career-family");
assert(
    cappedConflict !== undefined &&
        cappedConflict.contextImpact === 100 &&
        cappedConflict.contextualIntensity === 100,
    "Суммарное влияние и итоговая интенсивность должны ограничиваться 100.",
);
console.log("Ограничение суммарного влияния: OK");

const suppressed = applyMotivationConflictContext(conflicts, [
    {
        id: "complete-relief",
        conflictRuleId: "career-family",
        impact: -100,
        description: "Обстоятельства полностью сняли напряжение.",
    },
]);
const suppressedConflict = suppressed.find((item) => item.ruleId === "career-family");
assert(
    suppressedConflict !== undefined &&
        suppressedConflict.contextualIntensity === 0,
    "Влияние -100 должно полностью снять текущую выраженность конфликта.",
);
console.log("Полное временное снятие напряжения: OK");

const copied = applyMotivationConflictContext(conflicts, factors);
copied[0].contextFactors[0].description = "Изменено снаружи.";
assert(
    factors[0].description !== "Изменено снаружи.",
    "Результат не должен мутировать исходные факторы.",
);
assert(
    conflicts[0].intensity === 60,
    "Исходная оценка конфликта не должна изменяться.",
);
console.log("Защита исходных данных от мутаций: OK");

assertThrows(
    () => createMotivationConflictContextFactor({
        id: "bad-impact",
        conflictRuleId: "career-family",
        impact: 101,
        description: "Некорректный диапазон.",
    }),
    "Влияние выше 100 должно отклоняться.",
);
assertThrows(
    () => createMotivationConflictContextFactorSet([
        single,
        { ...single, description: "Повтор ID." },
    ]),
    "Повторяющиеся ID факторов должны отклоняться.",
);
assertThrows(
    () => applyMotivationConflictContext(conflicts, [
        {
            id: "unknown-rule",
            conflictRuleId: "missing-rule",
            impact: 10,
            description: "Ссылка на неизвестный конфликт.",
        },
    ]),
    "Ссылка на неизвестный конфликт должна отклоняться.",
);
console.log("Проверка некорректных факторов и ссылок: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
