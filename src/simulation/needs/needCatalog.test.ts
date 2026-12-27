import {
    getNeedDefinition,
    getNeedsByCategory,
    NEED_CATALOG,
    type NeedCategory,
} from "./needCatalog";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ КАТАЛОГА ПОТРЕБНОСТЕЙ ===");

const definitions = Object.values(NEED_CATALOG);
const ids = Object.keys(NEED_CATALOG);

assert(
    definitions.length === 16 && ids.length === 16,
    "Каталог должен содержать все 16 определённых потребностей.",
);
console.log("Количество потребностей: OK");

for (const [key, definition] of Object.entries(NEED_CATALOG)) {
    assert(
        key === definition.id,
        `Ключ каталога должен совпадать с id потребности: ${key}.`,
    );
    assert(
        definition.name.trim().length > 0 &&
        definition.description.trim().length > 0,
        `У потребности ${key} должны быть название и описание.`,
    );
    assert(
        definition.initialSatisfaction >= 0 &&
        definition.initialSatisfaction <= 100,
        `Начальная удовлетворённость потребности ${key} должна быть в диапазоне 0–100.`,
    );
    assert(
        definition.defaultImportance >= 0 &&
        definition.defaultImportance <= 100,
        `Важность потребности ${key} должна быть в диапазоне 0–100.`,
    );
}
console.log("Поля и числовые диапазоны определений: OK");

const categories: NeedCategory[] = [
    "physiological",
    "comfort",
    "social",
    "psychological",
];

for (const category of categories) {
    assert(
        getNeedsByCategory(category).length > 0,
        `Категория ${category} должна содержать хотя бы одну потребность.`,
    );
}
console.log("Выборка по всем категориям: OK");

assert(
    getNeedDefinition("hunger") === NEED_CATALOG.hunger,
    "Получение определения по ID должно возвращать запись каталога.",
);
console.log("Получение определения по ID: OK");

assert(
    NEED_CATALOG.romanticIntimacy.optional &&
    NEED_CATALOG.recognition.optional,
    "Романтическая близость и признание должны быть необязательными потребностями.",
);
console.log("Необязательные потребности: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
