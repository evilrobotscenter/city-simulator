import {
    getPersonalityEventResponseParameterDefinition,
    getPersonalityEventResponseParameters,
    PERSONALITY_EVENT_RESPONSE_CATALOG,
} from "./personalityEventResponseCatalog";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, message: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    assert(thrown, message);
}

console.log("=== ТЕСТЫ КАТАЛОГА ПАРАМЕТРОВ РЕАКЦИИ НА СОБЫТИЯ ===");
const parameters = getPersonalityEventResponseParameters();
assert(parameters.length === 6, "В стартовом каталоге должно быть шесть параметров.");
console.log("Полнота стартового каталога: OK");

for (const definition of parameters) {
    assert(definition.id in PERSONALITY_EVENT_RESPONSE_CATALOG, "ID параметра должен быть уникальным и известным.");
    assert(definition.name.length > 0 && definition.description.length > 0, "У параметра должны быть название и описание.");
    assert(definition.lowPole.length > 0 && definition.highPole.length > 0, "У параметра должны быть описаны оба полюса.");
}
console.log("Описания и полюса параметров: OK");

const definition = getPersonalityEventResponseParameterDefinition("negativeExperiencePersistence");
assert(definition.name.length > 0, "Поиск параметра должен возвращать определение.");
expectError(
    () => getPersonalityEventResponseParameterDefinition("unknown" as never),
    "Неизвестный параметр должен отклоняться.",
);
console.log("Поиск и проверка неизвестного ID: OK");

const copy = getPersonalityEventResponseParameters();
copy[0].name = "Изменено извне";
assert(
    getPersonalityEventResponseParameterDefinition(parameters[0].id).name !== "Изменено извне",
    "Изменение возвращённого массива не должно менять каталог.",
);
console.log("Защита каталога от внешней мутации: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
