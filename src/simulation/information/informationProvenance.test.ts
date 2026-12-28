import { createInformationProvenance } from "./informationProvenance";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const parents = ["origin-1", "origin-2"];
const provenance = createInformationProvenance({
    id: "origin-3",
    claimId: "claim-1",
    sourceType: "message",
    sourceId: "message-7",
    parentProvenanceIds: parents,
    createdAtMinute: 150,
});
parents.push("mutated");
assert(provenance.parentProvenanceIds.length === 2, "Независимая копия цепочки: OK");
assert(provenance.sourceType === "message", "Тип источника: OK");

const unknown = createInformationProvenance({
    id: "origin-unknown",
    claimId: "claim-1",
    sourceType: "unknown",
    createdAtMinute: 151,
});
assert(unknown.sourceId === undefined, "Неизвестный источник без выдуманного ID: OK");

for (const [label, input] of [
    ["пустой ID", { id: " ", claimId: "claim", sourceType: "unknown", createdAtMinute: 0 }],
    ["пустой ID утверждения", { id: "origin", claimId: " ", sourceType: "unknown", createdAtMinute: 0 }],
    ["неизвестный тип", { id: "origin", claimId: "claim", sourceType: "rumor", createdAtMinute: 0 }],
    ["дублирующиеся звенья", { id: "origin", claimId: "claim", sourceType: "message", parentProvenanceIds: ["a", "a"], createdAtMinute: 0 }],
    ["ссылка на себя", { id: "origin", claimId: "claim", sourceType: "message", parentProvenanceIds: ["origin"], createdAtMinute: 0 }],
    ["отрицательное время", { id: "origin", claimId: "claim", sourceType: "unknown", createdAtMinute: -1 }],
] as const) {
    let thrown = false;
    try {
        createInformationProvenance(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

console.log("Создание происхождения информации: OK");
console.log("Сохранение цепочки источников: OK");
console.log("Неизвестный источник: OK");
console.log("Независимость копии данных: OK");
console.log("Валидация обязательных полей и цепочки: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
