import type { InformationAssessmentRevisionInputRecord } from "./informationAssessmentRevisionInputRecord";
import type { InformationVerification } from "./informationVerification";
import type { SourceReliabilityAssessment } from "./sourceReliabilityAssessment";
import {
    createInformationAssessmentRevisionSourceReliabilityRecord,
} from "./informationAssessmentRevisionSourceReliabilityRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const revisionInput: InformationAssessmentRevisionInputRecord = {
    id: "revision-input-1",
    claimId: "claim-event",
    characterId: "npc-listener",
    previousAssessmentId: "assessment-before",
    assessmentId: "assessment-after",
    verificationAwarenessRecordId: "awareness-event",
    verificationId: "verification-event",
    consideredAtMinute: 180,
};
const verification: InformationVerification = {
    id: "verification-event",
    claimId: "claim-event",
    verifierCharacterId: "npc-investigator",
    method: "independent_source",
    outcome: "contradicted",
    evidenceProvenanceIds: ["evidence-independent"],
    verifiedAtMinute: 120,
};
const reliability: SourceReliabilityAssessment = {
    id: "reliability-assessment-1",
    sourceId: "npc-investigator",
    sourceType: "character",
    evaluatorCharacterId: "npc-listener",
    perceivedReliability: 25,
    assessedAtMinute: 90,
};

const link = createInformationAssessmentRevisionSourceReliabilityRecord(
    revisionInput,
    verification,
    reliability,
    { id: "revision-reliability-link" },
);
assert(link.assessmentRevisionInputRecordId === revisionInput.id, "Связь с конкретным входным сведением пересмотра: OK");
assert(link.verifierCharacterId === verification.verifierCharacterId, "Идентификация проверяющего: OK");
assert(link.evaluatorCharacterId === "npc-listener", "Доверие оценивает NPC, пересматривающий убеждение: OK");
assert(link.sourceReliabilityAssessmentId === reliability.id, "Ссылка на точную версию оценки надёжности: OK");
assert(link.consideredAtMinute === revisionInput.consideredAtMinute, "Фиксация времени учёта оценки надёжности: OK");

const highTrustOfAnotherNpc: SourceReliabilityAssessment = {
    ...reliability,
    id: "reliability-assessment-other-listener",
    evaluatorCharacterId: "npc-other-listener",
    perceivedReliability: 95,
};
expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        revisionInput,
        verification,
        highTrustOfAnotherNpc,
        { id: "link-other-listener" },
    ),
    "оценка надёжности принадлежит другому NPC",
);

const otherSource: SourceReliabilityAssessment = {
    ...reliability,
    id: "reliability-assessment-other-source",
    sourceId: "npc-unrelated",
};
expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        revisionInput,
        verification,
        otherSource,
        { id: "link-other-source" },
    ),
    "оценка относится не к проверяющему",
);

expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        revisionInput,
        { ...verification, id: "verification-other" },
        reliability,
        { id: "link-wrong-verification" },
    ),
    "подменён результат проверки",
);

expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        { ...revisionInput, consideredAtMinute: 80 },
        verification,
        reliability,
        { id: "link-future-reliability" },
    ),
    "оценка надёжности создана после пересмотра",
);

expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        revisionInput,
        { ...verification, verifiedAtMinute: 190 },
        reliability,
        { id: "link-future-verification" },
    ),
    "проверка произошла позже пересмотра",
);

expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        revisionInput,
        verification,
        { ...reliability, sourceType: "document" },
        { id: "link-non-character-source" },
    ),
    "источник оценки надёжности не является персонажем",
);

expectError(
    () => createInformationAssessmentRevisionSourceReliabilityRecord(
        revisionInput,
        verification,
        reliability,
        { id: revisionInput.id },
    ),
    "ID связи совпадает с ID входного сведения",
);

const originalRevision = { ...revisionInput };
const originalVerification = { ...verification, evidenceProvenanceIds: [...verification.evidenceProvenanceIds] };
const originalReliability = { ...reliability };
createInformationAssessmentRevisionSourceReliabilityRecord(
    revisionInput,
    verification,
    reliability,
    { id: "link-immutable" },
);
assert(
    revisionInput.consideredAtMinute === originalRevision.consideredAtMinute &&
    verification.outcome === originalVerification.outcome &&
    reliability.perceivedReliability === originalReliability.perceivedReliability,
    "Связь не меняет пересмотр, проверку или оценку надёжности: OK",
);

console.log("Привязка субъективной надёжности проверяющего: OK");
console.log("Различие оценок доверия у разных NPC: OK");
console.log("Проверка личности проверяющего и оценщика: OK");
console.log("Проверка хронологии и точных ссылок: OK");
console.log("Неизменность исходных записей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
