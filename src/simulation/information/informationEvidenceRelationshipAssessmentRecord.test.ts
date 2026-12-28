import {
    createInformationEvidenceRelationshipAssessmentRecord,
} from "./informationEvidenceRelationshipAssessmentRecord";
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
    id: "verification-1",
    claimId: "claim-1",
    verifierCharacterId: "npc-verifier",
    method: "independent_source",
    outcome: "supported",
    evidenceProvenanceIds: ["evidence-a", "evidence-b", "evidence-c"],
    verifiedAtMinute: 100,
};
const evidenceA: InformationProvenance = {
    id: "evidence-a",
    claimId: "claim-1",
    sourceType: "document",
    sourceId: "document-a",
    parentProvenanceIds: ["original-report"],
    createdAtMinute: 60,
};
const evidenceB: InformationProvenance = {
    id: "evidence-b",
    claimId: "claim-1",
    sourceType: "message",
    sourceId: "message-b",
    parentProvenanceIds: ["original-report"],
    createdAtMinute: 70,
};
const evidenceC: InformationProvenance = {
    id: "evidence-c",
    claimId: "claim-1",
    sourceType: "perception",
    sourceId: "perception-c",
    parentProvenanceIds: [],
    createdAtMinute: 80,
};

const sharedOrigin = createInformationEvidenceRelationshipAssessmentRecord(
    verification,
    evidenceA,
    evidenceB,
    {
        id: "relationship-shared",
        evaluatorCharacterId: "npc-verifier",
        relationship: "shared_origin",
        assessmentBasis: "documented_provenance",
        assessedAtMinute: 110,
        notes: "Оба сообщения восходят к одному первоначальному отчёту.",
    },
);
assert(sharedOrigin.relationship === "shared_origin", "Фиксация общего происхождения свидетельств: OK");
assert(sharedOrigin.firstEvidenceProvenanceId === evidenceA.id, "Ссылка на первое свидетельство: OK");
assert(sharedOrigin.secondEvidenceProvenanceId === evidenceB.id, "Ссылка на второе свидетельство: OK");

const independent = createInformationEvidenceRelationshipAssessmentRecord(
    verification,
    evidenceA,
    evidenceC,
    {
        id: "relationship-independent",
        evaluatorCharacterId: "npc-verifier",
        relationship: "independent_origins",
        assessmentBasis: "direct_investigation",
        assessedAtMinute: 110,
    },
);
assert(independent.relationship === "independent_origins", "Фиксация воспринимаемой независимости: OK");

const unknown = createInformationEvidenceRelationshipAssessmentRecord(
    verification,
    evidenceB,
    evidenceC,
    {
        id: "relationship-unknown",
        evaluatorCharacterId: "npc-verifier",
        relationship: "unknown",
        assessmentBasis: "unknown",
        assessedAtMinute: 110,
    },
);
assert(unknown.relationship === "unknown", "Неизвестная связь не подменяется независимостью: OK");

expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        evidenceA,
        evidenceA,
        { id: "same-evidence", evaluatorCharacterId: "npc-verifier", relationship: "same_origin", assessmentBasis: "documented_provenance", assessedAtMinute: 110 },
    ),
    "сравнение записи с самой собой",
);
expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        evidenceA,
        { ...evidenceC, claimId: "another-claim" },
        { id: "different-claim", evaluatorCharacterId: "npc-verifier", relationship: "independent_origins", assessmentBasis: "direct_investigation", assessedAtMinute: 110 },
    ),
    "разные утверждения",
);
expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        evidenceA,
        { ...evidenceC, id: "not-in-verification" },
        { id: "not-included", evaluatorCharacterId: "npc-verifier", relationship: "independent_origins", assessmentBasis: "direct_investigation", assessedAtMinute: 110 },
    ),
    "свидетельство отсутствует в проверке",
);
expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        { ...evidenceA, createdAtMinute: 101 },
        evidenceB,
        { id: "future-evidence", evaluatorCharacterId: "npc-verifier", relationship: "shared_origin", assessmentBasis: "documented_provenance", assessedAtMinute: 110 },
    ),
    "свидетельство появилось после проверки",
);
expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        evidenceA,
        evidenceB,
        { id: "early-assessment", evaluatorCharacterId: "npc-verifier", relationship: "shared_origin", assessmentBasis: "documented_provenance", assessedAtMinute: 99 },
    ),
    "оценка предшествует проверке",
);
expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        evidenceA,
        evidenceB,
        { id: "bad-assessor", evaluatorCharacterId: " ", relationship: "shared_origin", assessmentBasis: "documented_provenance", assessedAtMinute: 110 },
    ),
    "пустой ID оценщика",
);
expectError(
    () => createInformationEvidenceRelationshipAssessmentRecord(
        verification,
        evidenceA,
        evidenceB,
        { id: verification.id, evaluatorCharacterId: "npc-verifier", relationship: "shared_origin", assessmentBasis: "documented_provenance", assessedAtMinute: 110 },
    ),
    "ID оценки совпадает с ID проверки",
);

const originalEvidenceA = { ...evidenceA, parentProvenanceIds: [...evidenceA.parentProvenanceIds] };
const originalVerification = { ...verification, evidenceProvenanceIds: [...verification.evidenceProvenanceIds] };
createInformationEvidenceRelationshipAssessmentRecord(
    verification,
    evidenceA,
    evidenceB,
    { id: "immutable-check", evaluatorCharacterId: "npc-verifier", relationship: "shared_origin", assessmentBasis: "documented_provenance", assessedAtMinute: 110 },
);
assert(
    evidenceA.parentProvenanceIds[0] === originalEvidenceA.parentProvenanceIds[0] &&
    verification.evidenceProvenanceIds.length === originalVerification.evidenceProvenanceIds.length,
    "Исходное происхождение и проверка остаются неизменными: OK",
);

console.log("Фиксация общего происхождения свидетельств: OK");
console.log("Фиксация воспринимаемой независимости: OK");
console.log("Явное сохранение неизвестной связи: OK");
console.log("Проверка принадлежности проверке и утверждению: OK");
console.log("Проверка хронологии и идентификаторов: OK");
console.log("Неизменность исходных записей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
