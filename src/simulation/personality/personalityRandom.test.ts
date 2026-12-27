import { createPersonalityRandom } from "./personalityRandom";

function assert(condition: boolean, message: string): void {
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

console.log("=== ТЕСТЫ ДЕТЕРМИНИРОВАННОГО ГЕНЕРАТОРА ЛИЧНОСТИ ===");

const first = createPersonalityRandom("npc-ivan-001");
const second = createPersonalityRandom("npc-ivan-001");

const firstSequence = Array.from({ length: 10 }, () => first.next());
const secondSequence = Array.from({ length: 10 }, () => second.next());

assert(
    firstSequence.every((value, index) => value === secondSequence[index]),
    "Одинаковый seed должен создавать одинаковую последовательность.",
);
console.log("Повторяемость последовательности: OK");

const numericFirst = createPersonalityRandom(123456);
const numericSecond = createPersonalityRandom(123456);
const numericFirstSequence = Array.from({ length: 5 }, () => numericFirst.next());
const numericSecondSequence = Array.from({ length: 5 }, () => numericSecond.next());

assert(
    numericFirstSequence.every(
        (value, index) => value === numericSecondSequence[index],
    ),
    "Числовой seed должен поддерживать детерминированную последовательность.",
);
console.log("Поддержка числового seed: OK");

const differentSeed = createPersonalityRandom("npc-ivan-002");
const differentSequence = Array.from({ length: 10 }, () => differentSeed.next());

assert(
    firstSequence.some((value, index) => value !== differentSequence[index]),
    "Разные seed должны давать разные последовательности.",
);
console.log("Различие последовательностей: OK");

assert(
    firstSequence.every((value) => value >= 0 && value < 1),
    "Все значения должны находиться в диапазоне [0, 1).",
);
console.log("Диапазон значений: OK");

const independentA = createPersonalityRandom("independent");
const independentB = createPersonalityRandom("independent");
const aFirst = independentA.next();
independentA.next();
const bFirst = independentB.next();

assert(
    aFirst === bFirst,
    "Состояние одного источника не должно менять другой источник.",
);
console.log("Независимость источников: OK");

assertThrows(
    () => createPersonalityRandom("   "),
    "Пустой строковый seed должен отклоняться.",
);

assertThrows(
    () => createPersonalityRandom(Number.NaN),
    "NaN в качестве seed должен отклоняться.",
);

assertThrows(
    () => createPersonalityRandom(Number.POSITIVE_INFINITY),
    "Бесконечность в качестве seed должна отклоняться.",
);
console.log("Проверка некорректного seed: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
