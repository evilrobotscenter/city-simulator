import {
    createInformationVerification,
} from "./informationVerification";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const supported = createInformationVerification({
    id: "verification-1",
    claimId: "claim-1",
    verifierCharacterId: "npc-1",
    method: "independent_source",
    outcome: "supported",
    evidenceProvenanceIds: ["provenance-1", "provenance-2"],
    verifiedAtMinute: 120,
    notes: "Два источника не связаны между собой.",
});

assert(supported.outcome === "supported", "Создание подтверждающей проверки: OK");
assert(
    supported.evidenceProvenanceIds.length === 2,
    "Сохранение ссылок на свидетельства: OK",
);
assert(
    supported.notes === "Два источника не связаны между собой.",
    "Сохранение примечания: OK",
);

const inconclusive = createInformationVerification({
    id: "verification-2",
    claimId: "claim-1",
    verifierCharacterId: "npc-2",
    method: "direct_observation",
    outcome: "inconclusive",
    evidenceProvenanceIds: [],
    verifiedAtMinute: 140,
});
assert(
    inconclusive.evidenceProvenanceIds.length === 0,
    "Неубедительная проверка может не иметь свидетельств: OK",
);

const evidenceInput = [" provenance-3 "];
const copiedEvidence = createInformationVerification({
    id: "verification-3",
    claimId: "claim-2",
    verifierCharacterId: "npc-3",
    method: "document_review",
    outcome: "contradicted",
    evidenceProvenanceIds: evidenceInput,
    verifiedAtMinute: 150,
});
assert(
    copiedEvidence.evidenceProvenanceIds[0] === "provenance-3",
    "Нормализация ID свидетельств: OK",
);
evidenceInput[0] = "changed";
assert(
    copiedEvidence.evidenceProvenanceIds[0] === "provenance-3",
    "Входной массив не изменяет созданную запись: OK",
);

for (const [label, input] of [
    ["пустой ID проверки", { id: " ", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["пустой ID утверждения", { id: "v", claimId: " ", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["пустой ID проверяющего", { id: "v", claimId: "claim", verifierCharacterId: " ", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["неизвестный способ", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "magic", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["неизвестный результат", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "maybe", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["не массив свидетельств", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: "evidence", verifiedAtMinute: 0 }],
    ["пустой ID свидетельства", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [" "], verifiedAtMinute: 0 }],
    ["повтор ID свидетельства", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: ["p", "p"], verifiedAtMinute: 0 }],
    ["подтверждение без свидетельств", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "supported", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["опровержение без свидетельств", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "contradicted", evidenceProvenanceIds: [], verifiedAtMinute: 0 }],
    ["отрицательное время", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: -1 }],
    ["дробное время", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: 1.5 }],
    ["пустое примечание", { id: "v", claimId: "claim", verifierCharacterId: "npc", method: "other", outcome: "inconclusive", evidenceProvenanceIds: [], verifiedAtMinute: 0, notes: " " }],
] as const) {
    let thrown = false;
    try {
        createInformationVerification(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

console.log("Создание записи проверки: OK");
console.log("Сохранение и нормализация свидетельств: OK");
console.log("Неубедительная проверка без свидетельств: OK");
console.log("Требование свидетельств для подтверждения и опровержения: OK");
console.log("Валидация полей и времени: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
