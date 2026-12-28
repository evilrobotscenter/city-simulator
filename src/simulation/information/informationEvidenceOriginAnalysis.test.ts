import {
    analyzeInformationVerificationEvidenceOrigins,
} from "./informationEvidenceOriginAnalysis";
import type { InformationProvenance } from "./informationProvenance";
import type { InformationVerification } from "./informationVerification";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const verification: InformationVerification = {
    id: "verification-origin",
    claimId: "claim-origin",
    verifierCharacterId: "npc-verifier",
    method: "independent_source",
    outcome: "supported",
    evidenceProvenanceIds: ["article-a", "message-b", "witness-c", "unknown-d"],
    verifiedAtMinute: 100,
};

const records: InformationProvenance[] = [
    {
        id: "original-report",
        claimId: "claim-origin",
        sourceType: "perception",
        sourceId: "witness-original-perception",
        parentProvenanceIds: [],
        createdAtMinute: 10,
    },
    {
        id: "article-a",
        claimId: "claim-origin",
        sourceType: "document",
        sourceId: "article-a-doc",
        parentProvenanceIds: ["original-report"],
        createdAtMinute: 40,
    },
    {
        id: "message-b",
        claimId: "claim-origin",
        sourceType: "message",
        sourceId: "message-b-id",
        parentProvenanceIds: ["article-a", "original-report"],
        createdAtMinute: 60,
    },
    {
        id: "witness-c-root",
        claimId: "claim-origin",
        sourceType: "perception",
        sourceId: "independent-witness-perception",
        parentProvenanceIds: [],
        createdAtMinute: 20,
    },
    {
        id: "witness-c",
        claimId: "claim-origin",
        sourceType: "document",
        sourceId: "witness-c-statement",
        parentProvenanceIds: ["witness-c-root"],
        createdAtMinute: 70,
    },
    {
        id: "unknown-d",
        claimId: "claim-origin",
        sourceType: "unknown",
        parentProvenanceIds: [],
        createdAtMinute: 80,
    },
];

const result = analyzeInformationVerificationEvidenceOrigins(verification, records);
assert(result.comparisons.length === 6, "Построение всех пар свидетельств: OK");

const articleMessage = result.comparisons.find(
    (pair) => pair.firstEvidenceProvenanceId === "article-a" && pair.secondEvidenceProvenanceId === "message-b",
);
assert(articleMessage?.status === "shared_origin_found", "Обнаружение общей исходной записи в цепочках: OK");
assert(articleMessage?.sharedProvenanceIds.includes("original-report") === true, "Указание конкретного общего предка: OK");

const articleWitness = result.comparisons.find(
    (pair) => pair.firstEvidenceProvenanceId === "article-a" && pair.secondEvidenceProvenanceId === "witness-c",
);
assert(articleWitness?.status === "no_shared_origin_found", "Полные цепочки без общего записанного источника: OK");

const articleUnknown = result.comparisons.find(
    (pair) => pair.firstEvidenceProvenanceId === "article-a" && pair.secondEvidenceProvenanceId === "unknown-d",
);
assert(articleUnknown?.status === "incomplete", "Неизвестный первичный источник не объявляется независимым: OK");
assert(articleUnknown?.secondHasUnknownRoot === true, "Фиксация неизвестного корня: OK");

const missingParentRecords: InformationProvenance[] = [
    {
        id: "missing-parent-child",
        claimId: "claim-origin",
        sourceType: "message",
        sourceId: "message-with-gap",
        parentProvenanceIds: ["not-loaded-parent"],
        createdAtMinute: 40,
    },
    records.find((record) => record.id === "witness-c")!,
    records.find((record) => record.id === "witness-c-root")!,
];
const missingParentResult = analyzeInformationVerificationEvidenceOrigins(
    { ...verification, evidenceProvenanceIds: ["missing-parent-child", "witness-c"] },
    missingParentRecords,
);
assert(missingParentResult.comparisons[0].status === "incomplete", "Отсутствующее звено делает вывод неполным: OK");
assert(
    missingParentResult.comparisons[0].firstUnresolvedParentIds.includes("not-loaded-parent"),
    "Фиксация ID недостающего звена: OK",
);

const duplicateSourceRecords: InformationProvenance[] = [
    {
        id: "source-copy-a",
        claimId: "claim-origin",
        sourceType: "document",
        sourceId: "same-original-document",
        parentProvenanceIds: [],
        createdAtMinute: 10,
    },
    {
        id: "source-copy-b",
        claimId: "claim-origin",
        sourceType: "document",
        sourceId: "same-original-document",
        parentProvenanceIds: [],
        createdAtMinute: 20,
    },
];
const sameSourceResult = analyzeInformationVerificationEvidenceOrigins(
    { ...verification, evidenceProvenanceIds: ["source-copy-a", "source-copy-b"] },
    duplicateSourceRecords,
);
assert(sameSourceResult.comparisons[0].status === "shared_origin_found", "Обнаружение одного первичного source reference: OK");
assert(
    sameSourceResult.comparisons[0].sharedSourceReferences[0] === "document:same-original-document",
    "Указание совпавшей пары тип/ID источника: OK",
);

expectError(
    () => analyzeInformationVerificationEvidenceOrigins(verification, records.filter((record) => record.id !== "article-a")),
    "отсутствующее исходное свидетельство проверки",
);
expectError(
    () => analyzeInformationVerificationEvidenceOrigins(verification, [...records, records[0]]),
    "повторяющийся ID происхождения",
);
expectError(
    () => analyzeInformationVerificationEvidenceOrigins(
        verification,
        records.map((record) => record.id === "original-report" ? { ...record, claimId: "other-claim" } : record),
    ),
    "запись другого утверждения",
);
expectError(
    () => analyzeInformationVerificationEvidenceOrigins(
        verification,
        records.map((record) => record.id === "original-report" ? { ...record, createdAtMinute: 101 } : record),
    ),
    "запись создана после проверки",
);
expectError(
    () => analyzeInformationVerificationEvidenceOrigins(
        { ...verification, evidenceProvenanceIds: ["cycle-a", "witness-c"] },
        [
            { id: "cycle-a", claimId: "claim-origin", sourceType: "message", sourceId: "a", parentProvenanceIds: ["cycle-b"], createdAtMinute: 20 },
            { id: "cycle-b", claimId: "claim-origin", sourceType: "message", sourceId: "b", parentProvenanceIds: ["cycle-a"], createdAtMinute: 10 },
            records.find((record) => record.id === "witness-c")!,
            records.find((record) => record.id === "witness-c-root")!,
        ],
    ),
    "цикл в цепочке происхождения",
);
expectError(
    () => analyzeInformationVerificationEvidenceOrigins(
        { ...verification, evidenceProvenanceIds: ["late-child", "witness-c"] },
        [
            { id: "late-parent", claimId: "claim-origin", sourceType: "document", sourceId: "parent", parentProvenanceIds: [], createdAtMinute: 30 },
            { id: "late-child", claimId: "claim-origin", sourceType: "message", sourceId: "child", parentProvenanceIds: ["late-parent"], createdAtMinute: 20 },
            records.find((record) => record.id === "witness-c")!,
            records.find((record) => record.id === "witness-c-root")!,
        ],
    ),
    "родитель создан позже дочерней записи",
);

const originalRecords = records.map((record) => ({
    ...record,
    parentProvenanceIds: [...record.parentProvenanceIds],
}));
const originalVerificationIds = [...verification.evidenceProvenanceIds];
analyzeInformationVerificationEvidenceOrigins(verification, records);
assert(
    records.every((record, index) =>
        record.id === originalRecords[index].id &&
        record.parentProvenanceIds.join(",") === originalRecords[index].parentProvenanceIds.join(",")
    ) &&
    verification.evidenceProvenanceIds.join(",") === originalVerificationIds.join(","),
    "Исходные записи остаются неизменными: OK",
);

console.log("Построение всех пар свидетельств: OK");
console.log("Обнаружение общего первоисточника по цепочкам: OK");
console.log("Различение независимых и неизвестных цепочек: OK");
console.log("Обработка отсутствующих звеньев: OK");
console.log("Проверка циклов, хронологии и целостности: OK");
console.log("Неизменность исходных записей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
