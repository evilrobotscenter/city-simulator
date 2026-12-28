import { createInformationClaimOrigin } from "./informationClaimOrigin";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const origin = createInformationClaimOrigin({
    id: "origin-1",
    claimId: "claim-1",
    authorCharacterId: "npc-1",
    originType: "interpretation",
    originRecordId: "interpretation-1",
    createdAtMinute: 125,
});
assert(origin.claimId === "claim-1", "Связь с утверждением: OK");
assert(origin.authorCharacterId === "npc-1", "Сохранение автора утверждения: OK");
assert(origin.originType === "interpretation", "Основание в виде интерпретации: OK");
assert(origin.originRecordId === "interpretation-1", "Связь с исходной интерпретацией: OK");

const anonymousOrigin = createInformationClaimOrigin({
    id: "origin-2",
    claimId: "claim-2",
    originType: "unknown",
    createdAtMinute: 0,
});
assert(
    anonymousOrigin.authorCharacterId === undefined &&
        anonymousOrigin.originRecordId === undefined,
    "Неизвестное и безличное основание: OK",
);

for (const [label, input] of [
    ["пустой ID", { id: " ", claimId: "c", originType: "unknown", createdAtMinute: 0 }],
    ["пустой ID утверждения", { id: "o", claimId: " ", originType: "unknown", createdAtMinute: 0 }],
    ["неизвестный тип", { id: "o", claimId: "c", originType: "guesswork", createdAtMinute: 0 }],
    ["пустой автор", { id: "o", claimId: "c", authorCharacterId: " ", originType: "inference", createdAtMinute: 0 }],
    ["пустая исходная запись", { id: "o", claimId: "c", originRecordId: " ", originType: "perception", createdAtMinute: 0 }],
    ["отрицательное время", { id: "o", claimId: "c", originType: "unknown", createdAtMinute: -1 }],
    ["дробное время", { id: "o", claimId: "c", originType: "unknown", createdAtMinute: 1.5 }],
] as const) {
    let thrown = false;
    try {
        createInformationClaimOrigin(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

console.log("Создание основания утверждения: OK");
console.log("Связь с автором и исходной записью: OK");
console.log("Безличное неизвестное основание: OK");
console.log("Валидация полей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
