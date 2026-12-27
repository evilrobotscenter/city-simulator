import {
    addCharacterMotivationConflictContextFactor,
    getCharacterMotivationConflictContextFactorCount,
    getCharacterMotivationConflictContextFactors,
    removeCharacterMotivationConflictContextFactor,
    removeCharacterMotivationConflictContextFactors,
    resetMotivationConflictContextStore,
    updateCharacterMotivationConflictContextFactor,
} from "./motivationConflictContextStore";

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

function makeFactor(
    id: string,
    conflictRuleId: string,
    impact: number,
    description = `Обстоятельство ${id}.`,
) {
    return { id, conflictRuleId, impact, description };
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА КОНТЕКСТНЫХ ФАКТОРОВ КОНФЛИКТОВ ===");

resetMotivationConflictContextStore();

addCharacterMotivationConflictContextFactor(
    "npc-context-1",
    makeFactor("work-pressure", "career-family", 35),
);
addCharacterMotivationConflictContextFactor(
    "npc-context-1",
    makeFactor("childcare", "career-family", -20),
);
addCharacterMotivationConflictContextFactor(
    "npc-context-2",
    makeFactor("new-relationship", "career-romance", 25),
);

assert(
    getCharacterMotivationConflictContextFactorCount("npc-context-1") === 2 &&
    getCharacterMotivationConflictContextFactorCount("npc-context-2") === 1,
    "Факторы должны храниться раздельно для каждого персонажа.",
);
console.log("Добавление и изоляция факторов персонажей: OK");

const factors = getCharacterMotivationConflictContextFactors("npc-context-1");
assert(
    factors.length === 2 &&
    factors[0].id === "work-pressure" &&
    factors[1].id === "childcare",
    "Факторы должны возвращаться в порядке добавления.",
);
console.log("Получение действующих факторов: OK");

assertThrows(
    () => addCharacterMotivationConflictContextFactor(
        "npc-context-1",
        makeFactor("work-pressure", "career-family", 10),
    ),
    "Повторный ID фактора у одного персонажа должен отклоняться.",
);
addCharacterMotivationConflictContextFactor(
    "npc-context-2",
    makeFactor("work-pressure", "career-family", 10),
);
assert(
    getCharacterMotivationConflictContextFactorCount("npc-context-2") === 2,
    "Одинаковый ID фактора у разных персонажей допустим.",
);
console.log("Проверка уникальности ID внутри персонажа: OK");

updateCharacterMotivationConflictContextFactor(
    "npc-context-1",
    "work-pressure",
    makeFactor("work-pressure", "career-family", 60, "Повышенная нагрузка на работе."),
);
const updated = getCharacterMotivationConflictContextFactors("npc-context-1");
assert(
    updated[0].impact === 60 &&
    updated[0].description === "Повышенная нагрузка на работе.",
    "Обновление должно заменять данные существующего фактора.",
);
assertThrows(
    () => updateCharacterMotivationConflictContextFactor(
        "npc-context-1",
        "work-pressure",
        makeFactor("another-id", "career-family", 10),
    ),
    "При обновлении нельзя менять ID фактора.",
);
assertThrows(
    () => updateCharacterMotivationConflictContextFactor(
        "npc-context-1",
        "missing-factor",
        makeFactor("missing-factor", "career-family", 10),
    ),
    "Обновление отсутствующего фактора должно отклоняться.",
);
console.log("Обновление существующего фактора: OK");

const mutableFactor = makeFactor("copy-check", "career-family", 45);
addCharacterMotivationConflictContextFactor("npc-context-3", mutableFactor);
mutableFactor.impact = 0;
const returnedFactors = getCharacterMotivationConflictContextFactors("npc-context-3");
returnedFactors[0].impact = 1;
assert(
    getCharacterMotivationConflictContextFactors("npc-context-3")[0].impact === 45,
    "Внешнее изменение исходных и полученных объектов не должно менять хранилище.",
);
console.log("Защита хранилища от внешних мутаций: OK");

assert(
    removeCharacterMotivationConflictContextFactor("npc-context-1", "childcare"),
    "Удаление существующего фактора должно вернуть true.",
);
assert(
    !removeCharacterMotivationConflictContextFactor("npc-context-1", "childcare"),
    "Повторное удаление должно вернуть false.",
);
assert(
    getCharacterMotivationConflictContextFactorCount("npc-context-1") === 1,
    "После удаления должен остаться один фактор.",
);
console.log("Удаление отдельного фактора: OK");

removeCharacterMotivationConflictContextFactors("npc-context-1");
assert(
    getCharacterMotivationConflictContextFactorCount("npc-context-1") === 0 &&
    getCharacterMotivationConflictContextFactorCount("npc-context-2") === 2,
    "Удаление факторов одного персонажа не должно затрагивать остальных.",
);
resetMotivationConflictContextStore();
assert(
    getCharacterMotivationConflictContextFactorCount("npc-context-2") === 0,
    "Полный сброс должен очищать всё хранилище.",
);
console.log("Удаление факторов персонажа и полный сброс: OK");

assertThrows(
    () => getCharacterMotivationConflictContextFactors(""),
    "Пустой ID персонажа должен отклоняться.",
);
assertThrows(
    () => addCharacterMotivationConflictContextFactor(
        "npc-context-invalid",
        makeFactor("bad-impact", "career-family", 101),
    ),
    "Некорректный фактор должен отклоняться.",
);
console.log("Проверка некорректных данных: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
