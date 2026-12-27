import {
    createIndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    createMotivationConflictRuleSet,
} from "./motivationConflictRules";
import {
    evaluateMotivationConflicts,
} from "./motivationConflictEvaluation";

function assert(condition: boolean, message: string): void {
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

console.log("=== ТЕСТЫ ОЦЕНКИ КОНФЛИКТОВ МОТИВАЦИЙ ===");

const rules = createMotivationConflictRuleSet([
    {
        id: "stability-adventure",
        motivationA: "stability",
        motivationB: "adventure",
        tension: 70,
        description: "Стабильность может противоречить стремлению к приключениям.",
    },
    {
        id: "career-leisure",
        motivationA: "career",
        motivationB: "leisure",
        tension: 50,
        description: "Карьера может конкурировать со свободным временем.",
    },
]);

const profile = createIndividualMotivationsProfile("npc-1", {
    stability: { enabled: true, importance: 90 },
    adventure: { enabled: true, importance: 80 },
    career: { enabled: true, importance: 20 },
    leisure: { enabled: true, importance: 30 },
    family: { enabled: true, importance: 100 },
});

const evaluated = evaluateMotivationConflicts(rules, profile);
assert(evaluated.length === 2, "Должны оцениваться только две пары из набора правил.");
assert(
    evaluated[0].ruleId === "stability-adventure",
    "Более выраженный конфликт должен идти первым.",
);
assert(
    Math.abs(evaluated[0].intensity - 70 * Math.sqrt(0.9 * 0.8)) < 0.000001,
    "Интенсивность должна учитывать важность обеих мотиваций через геометрическое среднее.",
);
console.log("Расчёт интенсивности с учётом обеих мотиваций: OK");

const disabledProfile = createIndividualMotivationsProfile("npc-2", {
    stability: { enabled: true, importance: 100 },
    adventure: { enabled: false, importance: 100 },
    career: { enabled: true, importance: 100 },
    leisure: { enabled: true, importance: 100 },
});
const disabledResult = evaluateMotivationConflicts(rules, disabledProfile);
assert(disabledResult.length === 1, "Пара с выключенной мотивацией не должна учитываться.");
assert(disabledResult[0].ruleId === "career-leisure", "Должен остаться только активный конфликт.");
console.log("Исключение пар с выключенными мотивациями: OK");

const zeroImportance = createIndividualMotivationsProfile("npc-3", {
    stability: { enabled: true, importance: 0 },
    adventure: { enabled: true, importance: 100 },
});
const zeroResult = evaluateMotivationConflicts(rules, zeroImportance);
assert(zeroResult.length === 1, "Включённая пара должна присутствовать в оценке.");
assert(zeroResult[0].intensity === 0, "Нулевая важность одной стороны должна обнулять интенсивность.");
console.log("Обработка нулевой важности: OK");

const originalIntensity = evaluated[0].intensity;
evaluated[0].intensity = -1;
assert(
    evaluateMotivationConflicts(rules, profile)[0].intensity === originalIntensity,
    "Изменение результата не должно менять исходный профиль или правила.",
);
console.log("Независимость результата от исходных данных: OK");

assertThrows(
    () => evaluateMotivationConflicts(rules, {
        ...profile,
        motivations: {
            ...profile.motivations,
            stability: { enabled: true, importance: 101 },
        },
    }),
    "Некорректная важность должна отклоняться.",
);
assertThrows(
    () => evaluateMotivationConflicts(rules, {
        ...profile,
        motivations: {
            ...profile.motivations,
            unknown: { enabled: true, importance: 50 },
        } as typeof profile.motivations,
    }),
    "Неизвестная мотивация должна отклоняться.",
);
console.log("Проверка некорректного профиля: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
