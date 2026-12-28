import type { InformationClaim } from "./informationClaim";
import type { InformationVerification } from "./informationVerification";
import type { PersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";
import type { PersonalMemoryDetailFragmentDistortionRecord } from "./personalMemoryDetailFragmentDistortionRecord";
import {
    createPersonalMemoryDetailFragmentClaimVerificationRecord,
} from "./personalMemoryDetailFragmentClaimVerificationRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const claim: InformationClaim = {
    id: "claim-trip-proposal",
    statement: "Предложение поехать за город исходило от друга.",
    truthStatus: "undetermined",
    createdAtMinute: 90,
    updatedAtMinute: 90,
};
const verification: InformationVerification = {
    id: "verification-trip-proposal",
    claimId: claim.id,
    verifierCharacterId: "npc-witness",
    method: "independent_source",
    outcome: "contradicted",
    evidenceProvenanceIds: ["evidence-conversation"],
    verifiedAtMinute: 160,
};
const reconstruction: PersonalMemoryDetailFragmentReconstructionRecord = {
    id: "reconstruction-trip-proposal",
    fragmentRecallRecordId: "fragment-recall-trip",
    fragmentId: "fragment-trip",
    detailId: "detail-trip",
    memoryId: "memory-trip",
    characterId: "npc-owner",
    detailRecallRecordId: "detail-recall-trip",
    recallRecordId: "recall-trip",
    reconstructedContent: "Друг предложил поехать за город.",
    reconstructionCompleteness: 90,
    confidence: 70,
    reconstructedAtMinute: 100,
};
const distortion: PersonalMemoryDetailFragmentDistortionRecord = {
    id: "distortion-trip-proposal",
    reconstructionRecordId: reconstruction.id,
    previousDistortionRecordId: undefined,
    fragmentRecallRecordId: reconstruction.fragmentRecallRecordId,
    fragmentId: reconstruction.fragmentId,
    detailId: reconstruction.detailId,
    memoryId: reconstruction.memoryId,
    characterId: reconstruction.characterId,
    distortionType: "misattribution",
    trigger: "retelling",
    distortedContent: "Брат предложил поехать за город.",
    confidence: 95,
    distortedAtMinute: 140,
};

const linkedReconstruction = createPersonalMemoryDetailFragmentClaimVerificationRecord(
    { versionType: "reconstruction", versionId: reconstruction.id, reconstruction },
    claim,
    verification,
    { id: "link-reconstruction", linkedAtMinute: 170 },
);
assert(linkedReconstruction.versionId === reconstruction.id, "Привязка к точной реконструкции: OK");
assert(linkedReconstruction.claimId === claim.id, "Ссылка на проверяемое утверждение: OK");
assert(linkedReconstruction.verificationId === verification.id, "Ссылка на конкретную проверку: OK");

const linkedDistortion = createPersonalMemoryDetailFragmentClaimVerificationRecord(
    { versionType: "distortion", versionId: distortion.id, distortion },
    claim,
    verification,
    { id: "link-distortion", linkedAtMinute: 171 },
);
assert(linkedDistortion.versionType === "distortion", "Привязка к точной версии искажения: OK");
assert(linkedDistortion.versionId === distortion.id, "Искажение не смешивается с исходной реконструкцией: OK");
assert(linkedDistortion.reconstructionRecordId === reconstruction.id, "Сохраняется связь с исходной реконструкцией: OK");

expectError(
    () => createPersonalMemoryDetailFragmentClaimVerificationRecord(
        { versionType: "reconstruction", versionId: reconstruction.id, reconstruction },
        { ...claim, id: "another-claim" },
        verification,
        { id: "link-wrong-claim", linkedAtMinute: 170 },
    ),
    "проверка относится к другому утверждению",
);
expectError(
    () => createPersonalMemoryDetailFragmentClaimVerificationRecord(
        { versionType: "reconstruction", versionId: "wrong-id", reconstruction },
        claim,
        verification,
        { id: "link-wrong-version", linkedAtMinute: 170 },
    ),
    "ID версии не совпадает с переданной записью",
);
expectError(
    () => createPersonalMemoryDetailFragmentClaimVerificationRecord(
        { versionType: "distortion", versionId: distortion.id, distortion },
        claim,
        verification,
        { id: "link-before-check", linkedAtMinute: 159 },
    ),
    "связь создана раньше проверки",
);
expectError(
    () => createPersonalMemoryDetailFragmentClaimVerificationRecord(
        { versionType: "reconstruction", versionId: reconstruction.id, reconstruction },
        claim,
        { ...verification, verifiedAtMinute: 89 },
        { id: "link-early-verification", linkedAtMinute: 170 },
    ),
    "проверка раньше создания утверждения",
);
expectError(
    () => createPersonalMemoryDetailFragmentClaimVerificationRecord(
        { versionType: "reconstruction", versionId: reconstruction.id, reconstruction },
        claim,
        verification,
        { id: claim.id, linkedAtMinute: 170 },
    ),
    "ID связи совпадает с ID утверждения",
);

const originalClaim = { ...claim };
const originalVerification = { ...verification, evidenceProvenanceIds: [...verification.evidenceProvenanceIds] };
const originalReconstruction = { ...reconstruction };
const originalDistortion = { ...distortion };
createPersonalMemoryDetailFragmentClaimVerificationRecord(
    { versionType: "distortion", versionId: distortion.id, distortion },
    claim,
    verification,
    { id: "link-immutable", linkedAtMinute: 180 },
);
assert(
    claim.truthStatus === originalClaim.truthStatus &&
    verification.outcome === originalVerification.outcome &&
    reconstruction.reconstructedContent === originalReconstruction.reconstructedContent &&
    distortion.distortedContent === originalDistortion.distortedContent,
    "Связь не меняет утверждение, результат проверки или версии воспоминания: OK",
);

console.log("Привязка проверки к исходной реконструкции: OK");
console.log("Привязка проверки к отдельной версии искажения: OK");
console.log("Проверка соответствия утверждения и результата проверки: OK");
console.log("Проверка идентификаторов и хронологии: OK");
console.log("Неизменность исходных сущностей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
