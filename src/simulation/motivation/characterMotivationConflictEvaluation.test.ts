import {
    createIndividualMotivationsProfile,
} from "./individualMotivationsProfile";
import {
    createMotivationConflictRuleSet,
} from "./motivationConflictRules";
import {
    addCharacterMotivationConflictContextFactor,
    resetMotivationConflictContextStore,
} from "./motivationConflictContextStore";
import {
    evaluateCharacterMotivationConflicts,
} from "./characterMotivationConflictEvaluation";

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

console.log("=== ТЕСТЫ ОЦЕНКИ КОНФЛИКТОВ ПЕРСОНАЖА ===");

resetMotivationConflictContextStore();

const rules = createMotivationConflictRuleSet([
    {
        id: "career-family",
        motivationA: "career",
        motivationB: "family",
        tension: 80,
        description: "Работа может конкурировать с семейной жизнью.",
    },
    {
        id: "career-adventure",
        motivationA: "career",
        motivationB: "adventure",
        tension: 50,
        description: "Карьера может ограничивать стремление к приключениям.",
    },
]);

const profile = createIndividualMotivationsProfile("npc-combined-1", {
    career: { enabled: true, importance: 90 },
    family: { enabled: true, importance: 80 },
    adventure: { enabled: true, importance: 70 },
});

addCharacterMotivationConflictContextFactor(
    "npc-combined-1",
    {
        id: "overtime",
        conflictRuleId: "career-family",
        impact: 50,
        description: "Персонаж временно работает сверхурочно.",
    },
);

addCharacterMotivationConflictContextFactor(
    "npc-combined-1",
    {
        id: "family-support",
        conflictRuleId: "career-family",
        impact: -20,
        description: "Партнёр помогает с домашними обязанностями.",
    },
);

addCharacterMotivationConflictContextFactor(
    "npc-combined-2",
    {
        id: "other-npc-factor",
        conflictRuleId: "career-family",
        impact: -100,
        description: "Обстоятельство другого персонажа.",
    },
);

const result = evaluateCharacterMotivationConflicts(
    "npc-combined-1",
    rules,
    profile,
);

assert(result.length === 2, "Должны быть рассчитаны обе активные пары мотиваций.");
const familyConflict = result.find(
    (conflict) => conflict.ruleId === "career-family",
);
assert(
    familyConflict !== undefined,
    "Конфликт карьеры и семьи должен присутствовать.",
);
assert(
    familyConflict.contextImpact === 30,
    "Влияния обстоятельств одной пары должны складываться.",
);
assert(
    Math.abs(familyConflict.contextualIntensity - familyConflict.intensity * 1.3) < 0.000001,
    "Итоговая интенсивность должна учитывать контекстное влияние.",
);
assert(
    familyConflict.contextFactors.length === 2,
    "Результат должен содержать факторы, повлиявшие на конфликт.",
);
console.log("Объединение базовой оценки и действующих обстоятельств: OK");

const adventureConflict = result.find(
    (conflict) => conflict.ruleId === "career-adventure",
);
assert(
    adventureConflict !== undefined,
    "Конфликт карьеры и приключений должен присутствовать.",
);
assert(
    adventureConflict.contextImpact === 0 &&
    adventureConflict.contextualIntensity === adventureConflict.intensity,
    "Отсутствие обстоятельств не должно менять интенсивность конфликта.",
);
console.log("Конфликты без контекстных факторов: OK");

const before = familyConflict.contextualIntensity;
familyConflict.contextFactors[0].impact = -100;
assert(
    evaluateCharacterMotivationConflicts(
        "npc-combined-1",
        rules,
        profile,
    ).find((conflict) => conflict.ruleId === "career-family")?.contextualIntensity === before,
    "Изменение результата не должно менять факторы в хранилище.",
);
console.log("Отсутствие побочных изменений хранилища: OK");

assertThrows(
    () => evaluateCharacterMotivationConflicts(
        "npc-other",
        rules,
        profile,
    ),
    "Несовпадающий ID персонажа и профиля должен отклоняться.",
);
assertThrows(
    () => evaluateCharacterMotivationConflicts("", rules, profile),
    "Пустой ID персонажа должен отклоняться.",
);
console.log("Проверка соответствия ID персонажа: OK");

resetMotivationConflictContextStore();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
