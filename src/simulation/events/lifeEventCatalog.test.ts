import {
    getLifeEventDefinition,
    getLifeEventsByCategory,
    LIFE_EVENT_CATALOG,
    type LifeEventCategory,
} from "./lifeEventCatalog";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

console.log("=== ТЕСТЫ КАТАЛОГА ЖИЗНЕННЫХ СОБЫТИЙ ===");

const definitions = Object.values(LIFE_EVENT_CATALOG);
const ids = Object.keys(LIFE_EVENT_CATALOG);

assert(
    definitions.length === 38 && ids.length === 38,
    "Каталог должен содержать все 38 определённых типов событий.",
);
console.log("Количество событий: OK");

for (const [key, definition] of Object.entries(LIFE_EVENT_CATALOG)) {
    assert(
        key === definition.id,
        `Ключ каталога должен совпадать с ID события: ${key}.`,
    );
    assert(
        definition.name.trim().length > 0 &&
            definition.description.trim().length > 0,
        `У события ${key} должны быть название и описание.`,
    );
}
console.log("Поля и идентификаторы определений: OK");

const categories: LifeEventCategory[] = [
    "personal",
    "relationships",
    "family",
    "work",
    "finances",
    "housing",
    "health",
    "education",
    "social",
];

for (const category of categories) {
    assert(
        getLifeEventsByCategory(category).length > 0,
        `Категория ${category} должна содержать хотя бы одно событие.`,
    );
}
console.log("Наличие событий во всех категориях: OK");

assert(
    getLifeEventDefinition("marriage") === LIFE_EVENT_CATALOG.marriage,
    "Получение определения по ID должно возвращать запись каталога.",
);
console.log("Получение определения по ID: OK");

assert(
    getLifeEventDefinition("got_job").category === "work" &&
        getLifeEventDefinition("child_born").category === "family" &&
        getLifeEventDefinition("moved_home").category === "housing",
    "События должны находиться в соответствующих категориях.",
);
console.log("Распределение событий по категориям: OK");

assert(
    getLifeEventsByCategory("relationships").some(
        (event) => event.id === "started_romantic_relationship",
    ) &&
        getLifeEventsByCategory("relationships").some(
            (event) => event.id === "friendship_ended",
        ),
    "Каталог должен различать начало и окончание отношений.",
);
console.log("Покрытие изменений отношений: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
