import {
    getMotivationDefinition,
    getMotivationsByCategory,
    MOTIVATION_CATALOG,
    type MotivationCategory,
} from "./motivationCatalog";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ КАТАЛОГА МОТИВАЦИЙ ===");

const definitions = Object.values(MOTIVATION_CATALOG);
const ids = Object.keys(MOTIVATION_CATALOG);

assert(
    definitions.length === 20 && ids.length === 20,
    "Каталог должен содержать все 20 определённых мотиваций.",
);
console.log("Количество мотиваций: OK");

for (const [key, definition] of Object.entries(MOTIVATION_CATALOG)) {
    assert(
        key === definition.id,
        `Ключ каталога должен совпадать с id мотивации: ${key}.`,
    );
    assert(
        definition.name.trim().length > 0 &&
            definition.description.trim().length > 0,
        `У мотивации ${key} должны быть название и описание.`,
    );
}
console.log("Поля и идентификаторы определений: OK");

const categories: MotivationCategory[] = [
    "relationships",
    "achievement",
    "personalGrowth",
    "lifestyle",
    "security",
    "socialContribution",
];

for (const category of categories) {
    assert(
        getMotivationsByCategory(category).length > 0,
        `Категория ${category} должна содержать хотя бы одну мотивацию.`,
    );
}
console.log("Наличие записей во всех категориях: OK");

assert(
    getMotivationDefinition("career") === MOTIVATION_CATALOG.career,
    "Получение определения по ID должно возвращать запись каталога.",
);
console.log("Получение определения по ID: OK");

assert(
    getMotivationDefinition("family").category === "relationships" &&
        getMotivationDefinition("adventure").category === "lifestyle",
    "Мотивации должны находиться в соответствующих категориях.",
);
console.log("Распределение мотиваций по категориям: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
