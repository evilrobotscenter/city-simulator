import type { InformationAssessment } from "./informationAssessment";
import type { InformationVerification } from "./informationVerification";
import type { InformationVerificationAwarenessRecord } from "./informationVerificationAwarenessRecord";
import {
    createInformationAssessmentRevisionInputRecord,
} from "./informationAssessmentRevisionInputRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const previousAssessment: InformationAssessment = {
    id: "assessment-before",
    claimId: "claim-event",
    characterId: "npc-listener",
    confidence: 35,
    assessedAtMinute: 100,
};
const revisedAssessment: InformationAssessment = {
    id: "assessment-after",
    claimId: "claim-event",
    characterId: "npc-listener",
    confidence: 20,
    assessedAtMinute: 160,
    previousAssessmentId: previousAssessment.id,
    revisionReason: "Узнал о противоречащем результате независимой проверки.",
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
const awareness: InformationVerificationAwarenessRecord = {
    id: "awareness-event",
    verificationId: verification.id,
    claimId: verification.claimId,
    characterId: "npc-listener",
    sourceType: "conversation",
    sourceId: "conversation-investigation",
    acquiredAtMinute: 140,
};

const revisionInput = createInformationAssessmentRevisionInputRecord(
    previousAssessment,
    revisedAssessment,
    awareness,
    verification,
    { id: "revision-input-1" },
);
assert(revisionInput.previousAssessmentId === previousAssessment.id, "Связь с предыдущей оценкой: OK");
assert(revisionInput.assessmentId === revisedAssessment.id, "Связь с новой оценкой: OK");
assert(revisionInput.verificationAwarenessRecordId === awareness.id, "Связь с фактом осведомлённости: OK");
assert(revisionInput.verificationId === verification.id, "Связь с точным результатом проверки: OK");
assert(revisionInput.characterId === "npc-listener", "Учитывающий результат NPC не обязан быть проверяющим: OK");
assert(revisionInput.consideredAtMinute === revisedAssessment.assessedAtMinute, "Фиксация времени пересмотра: OK");

const unchangedConfidenceAssessment: InformationAssessment = {
    ...revisedAssessment,
    id: "assessment-after-unchanged",
    confidence: revisedAssessment.confidence,
    assessedAtMinute: 170,
    previousAssessmentId: revisedAssessment.id,
};
const unchangedInput = createInformationAssessmentRevisionInputRecord(
    revisedAssessment,
    unchangedConfidenceAssessment,
    { ...awareness, id: "awareness-second-source", sourceType: "document", sourceId: "report-copy", acquiredAtMinute: 165 },
    verification,
    { id: "revision-input-unchanged" },
);
assert(
    unchangedInput.assessmentId === unchangedConfidenceAssessment.id,
    "Повторная оценка допускается без изменения числовой уверенности: OK",
);

expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        { ...revisedAssessment, previousAssessmentId: "wrong-previous" },
        awareness,
        verification,
        { id: "revision-wrong-chain" },
    ),
    "нарушена цепочка предыдущих оценок",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        revisedAssessment,
        { ...awareness, characterId: "npc-other" },
        verification,
        { id: "revision-other-character" },
    ),
    "результат известен другому NPC",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        revisedAssessment,
        { ...awareness, claimId: "another-claim" },
        verification,
        { id: "revision-other-claim" },
    ),
    "осведомлённость относится к другому утверждению",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        { ...revisedAssessment, assessedAtMinute: 130 },
        awareness,
        verification,
        { id: "revision-before-awareness" },
    ),
    "пересмотр раньше получения результата",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        revisedAssessment,
        awareness,
        { ...verification, id: "verification-substituted" },
        { id: "revision-wrong-verification" },
    ),
    "подменён результат проверки",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        revisedAssessment,
        awareness,
        { ...verification, verifiedAtMinute: 150 },
        { id: "revision-verification-after-awareness" },
    ),
    "проверка произошла позже заявленного ознакомления",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        { ...revisedAssessment, claimId: "another-claim" },
        awareness,
        verification,
        { id: "revision-mismatched-assessment" },
    ),
    "новая оценка относится к другому утверждению",
);
expectError(
    () => createInformationAssessmentRevisionInputRecord(
        previousAssessment,
        revisedAssessment,
        awareness,
        verification,
        { id: revisedAssessment.id },
    ),
    "ID записи совпадает с ID новой оценки",
);

const previousSnapshot = { ...previousAssessment };
const revisedSnapshot = { ...revisedAssessment };
const verificationSnapshot = { ...verification, evidenceProvenanceIds: [...verification.evidenceProvenanceIds] };
createInformationAssessmentRevisionInputRecord(
    previousAssessment,
    revisedAssessment,
    awareness,
    verification,
    { id: "revision-input-immutable" },
);
assert(
    previousAssessment.confidence === previousSnapshot.confidence &&
    revisedAssessment.confidence === revisedSnapshot.confidence &&
    verification.outcome === verificationSnapshot.outcome,
    "Связь не меняет историю оценок и результат проверки: OK",
);

console.log("Связь пересмотра с предыдущей и новой оценкой: OK");
console.log("Учитывается результат, известный конкретному NPC: OK");
console.log("Проверка совпадения утверждения и результата проверки: OK");
console.log("Проверка хронологии и истории оценок: OK");
console.log("Повторная оценка без изменения уверенности: OK");
console.log("Неизменность исходных записей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
