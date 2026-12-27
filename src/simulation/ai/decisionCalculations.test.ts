import {
    chooseBestAction,
} from "./decisionCalculations";

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

console.log("=== ТЕСТЫ ВЫБОРА ДЕЙСТВИЯ ===");

const result = chooseBestAction([
    {
        id: "eat",
        factors: [
            { id: "need", value: 90, weight: 70 },
            { id: "cost", value: 60, weight: 30 },
        ],
    },
    {
        id: "sleep",
        factors: [
            { id: "need", value: 50, weight: 70 },
            { id: "cost", value: 90, weight: 30 },
        ],
    },
    {
        id: "walk",
        factors: [
            { id: "need", value: 20, weight: 100 },
        ],
    },
]);

assert(
    result.selected?.id === "eat",
    "Должен выбираться кандидат с наибольшей оценкой.",
);
console.log("Выбор лучшего кандидата: OK");

assert(
    result.candidates.length === 3 &&
    result.candidates[0].id === "eat" &&
    result.candidates[1].id === "sleep" &&
    result.candidates[2].id === "walk",
    "В результате должны сохраняться все кандидаты в исходном порядке.",
);
console.log("Сохранение оценок всех кандидатов: OK");

assert(
    result.selected.score === 81 &&
    result.selected.totalWeight === 100 &&
    result.selected.factors.length === 2 &&
    result.selected.factors[0].id === "need" &&
    result.selected.factors[0].contribution === 63 &&
    result.selected.factors[1].contribution === 18,
    "Выбранный кандидат должен содержать полную расшифровку факторов.",
);
console.log("Расшифровка выбранного кандидата: OK");

assert(
    result.candidates[1].score === 62 &&
    result.candidates[1].factors[0].contribution === 35 &&
    result.candidates[1].factors[1].contribution === 27,
    "Расшифровка должна сохраняться и для проигравших кандидатов.",
);
console.log("Расшифровка остальных кандидатов: OK");

const emptyResult = chooseBestAction([]);

assert(
    emptyResult.selected === null &&
    emptyResult.candidates.length === 0,
    "Для пустого списка не должно выбираться действие.",
);
console.log("Пустой список кандидатов: OK");

const tieResult = chooseBestAction([
    {
        id: "first",
        factors: [{ id: "score", value: 75, weight: 100 }],
    },
    {
        id: "second",
        factors: [{ id: "score", value: 75, weight: 100 }],
    },
]);

assert(
    tieResult.selected?.id === "first",
    "При равных оценках должен побеждать первый кандидат.",
);
console.log("Разрешение равных оценок: OK");

assertThrows(
    () => chooseBestAction([
        {
            id: "duplicate",
            factors: [],
        },
        {
            id: "duplicate",
            factors: [],
        },
    ]),
    "Повторяющиеся ID кандидатов должны отклоняться.",
);

assertThrows(
    () => chooseBestAction([
        {
            id: "invalid",
            factors: [{ id: "bad", value: 150, weight: 100 }],
        },
    ]),
    "Некорректные факторы кандидата должны отклоняться.",
);
console.log("Проверка некорректных кандидатов: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
