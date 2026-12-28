import { createInformationClaim } from "./informationClaim";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const claim = createInformationClaim({
    id: "claim-1",
    statement: "Кафе у терминала закрылось.",
    createdAtMinute: 120,
});
assert(claim.id === "claim-1", "Создание утверждения: OK");
assert(claim.truthStatus === "undetermined", "Неизвестная истинность по умолчанию: OK");
assert(claim.updatedAtMinute === 120, "Начальное время обновления: OK");

const confirmed = createInformationClaim({
    id: "claim-2",
    statement: "Парк открыт.",
    truthStatus: "true",
    createdAtMinute: 10,
});
assert(confirmed.truthStatus === "true", "Сохранение установленной истинности: OK");

for (const [label, input] of [
    ["пустой ID", { id: " ", statement: "Факт", createdAtMinute: 0 }],
    ["пустая формулировка", { id: "x", statement: " ", createdAtMinute: 0 }],
    ["отрицательное время", { id: "x", statement: "Факт", createdAtMinute: -1 }],
    ["дробное время", { id: "x", statement: "Факт", createdAtMinute: 1.5 }],
    ["неизвестный статус", { id: "x", statement: "Факт", truthStatus: "maybe", createdAtMinute: 0 }],
] as const) {
    let thrown = false;
    try {
        createInformationClaim(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

console.log("Создание утверждения: OK");
console.log("Неизвестная истинность по умолчанию: OK");
console.log("Сохранение установленной истинности: OK");
console.log("Валидация обязательных полей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
