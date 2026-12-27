import {
    calculateNeedPriority,
    NEED_CONTEXT_WEIGHTS,
} from "./needPriority";
import {
    DEFAULT_NEED_CONTEXT,
} from "./needContext";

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

console.log("=== ТЕСТЫ ПРАКТИЧЕСКОГО ПРИОРИТЕТА ПОТРЕБНОСТЕЙ ===");

assert(
    Math.abs(
        NEED_CONTEXT_WEIGHTS.urgency +
        NEED_CONTEXT_WEIGHTS.availability +
        NEED_CONTEXT_WEIGHTS.opportunity - 1
    ) < 0.000001,
    "Сумма весов контекстных факторов должна равняться 1.",
);
console.log("Сумма весов контекста: OK");

assert(
    calculateNeedPriority(60, DEFAULT_NEED_CONTEXT) === 60,
    "Нейтральный контекст не должен менять базовое давление.",
);
console.log("Нейтральный контекст: OK");

assert(
    calculateNeedPriority(80, {
        urgency: 100,
        availability: 100,
        opportunity: 100,
    }) === 100,
    "Максимально благоприятный контекст должен повышать приоритет, но не выше 100.",
);
console.log("Повышение при благоприятном контексте: OK");

assert(
    calculateNeedPriority(80, {
        urgency: 0,
        availability: 0,
        opportunity: 0,
    }) === 40,
    "Неблагоприятный контекст должен снижать приоритет, но сохранять значимость потребности.",
);
console.log("Снижение при неблагоприятном контексте: OK");

assert(
    calculateNeedPriority(80, {
        urgency: 100,
        availability: 0,
        opportunity: 50,
    }) > calculateNeedPriority(80, {
        urgency: 0,
        availability: 100,
        opportunity: 50,
    }),
    "Срочность должна иметь больший вес, чем доступность.",
);
console.log("Влияние весов факторов: OK");

assert(
    calculateNeedPriority(0, DEFAULT_NEED_CONTEXT) === 0 &&
    calculateNeedPriority(100, DEFAULT_NEED_CONTEXT) === 100,
    "Нулевое и максимальное давление должны обрабатываться корректно.",
);
console.log("Граничные значения: OK");

assertThrows(
    () => calculateNeedPriority(-1, DEFAULT_NEED_CONTEXT),
    "Давление ниже 0 должно отклоняться.",
);
assertThrows(
    () => calculateNeedPriority(101, DEFAULT_NEED_CONTEXT),
    "Давление выше 100 должно отклоняться.",
);
assertThrows(
    () => calculateNeedPriority(50, {
        ...DEFAULT_NEED_CONTEXT,
        opportunity: Number.NaN,
    }),
    "Некорректный контекстный фактор должен отклоняться.",
);
console.log("Проверка некорректных данных: OK");

const context = { ...DEFAULT_NEED_CONTEXT };
const before = { ...context };
calculateNeedPriority(50, context);
assert(
    context.urgency === before.urgency &&
    context.availability === before.availability &&
    context.opportunity === before.opportunity,
    "Расчёт не должен изменять входной контекст.",
);
console.log("Отсутствие мутаций: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
