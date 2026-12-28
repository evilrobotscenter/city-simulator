import type { InformationVerification } from "./informationVerification";
import {
    createInformationVerificationAwarenessRecord,
} from "./informationVerificationAwarenessRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}
function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const verification: InformationVerification = {
    id: "verification-claim",
    claimId: "claim-claim",
    verifierCharacterId: "npc-verifier",
    method: "independent_source",
    outcome: "contradicted",
    evidenceProvenanceIds: ["evidence-1"],
    verifiedAtMinute: 120,
};

const selfAwareness = createInformationVerificationAwarenessRecord(
    verification,
    "npc-verifier",
    {
        id: "awareness-self",
        sourceType: "own_verification",
        acquiredAtMinute: 120,
    },
);
assert(selfAwareness.verificationId === verification.id, "Связь с конкретной проверкой: OK");
assert(selfAwareness.claimId === verification.claimId, "Сохранение проверяемого утверждения: OK");
assert(selfAwareness.characterId === verification.verifierCharacterId, "Собственная проверка принадлежит проверяющему NPC: OK");

const conversationAwareness = createInformationVerificationAwarenessRecord(
    verification,
    "npc-listener",
    {
        id: "awareness-conversation",
        sourceType: "conversation",
        sourceId: "conversation-42",
        acquiredAtMinute: 150,
    },
);
assert(conversationAwareness.characterId === "npc-listener", "Получатель результата отделён от проверяющего: OK");
assert(conversationAwareness.sourceId === "conversation-42", "Фиксация канала получения результата: OK");
assert(conversationAwareness.acquiredAtMinute === 150, "Фиксация времени ознакомления: OK");

const messageAwareness = createInformationVerificationAwarenessRecord(
    verification,
    "npc-reader",
    {
        id: "awareness-message",
        sourceType: "message",
        sourceId: "message-verification-report",
        acquiredAtMinute: 160,
    },
);
assert(messageAwareness.sourceType === "message", "Получение результата из сообщения: OK");

expectError(
    () => createInformationVerificationAwarenessRecord(
        verification,
        "npc-unrelated",
        { id: "awareness-fake-own", sourceType: "own_verification", acquiredAtMinute: 120 },
    ),
    "чужая проверка указана как собственная",
);
expectError(
    () => createInformationVerificationAwarenessRecord(
        verification,
        "npc-listener",
        { id: "awareness-no-source", sourceType: "conversation", acquiredAtMinute: 150 },
    ),
    "внешний источник не указан",
);
expectError(
    () => createInformationVerificationAwarenessRecord(
        verification,
        "npc-listener",
        { id: "awareness-empty-source", sourceType: "message", sourceId: " ", acquiredAtMinute: 150 },
    ),
    "пустой ID внешнего источника",
);
expectError(
    () => createInformationVerificationAwarenessRecord(
        verification,
        "npc-listener",
        { id: "awareness-before-check", sourceType: "conversation", sourceId: "conversation-43", acquiredAtMinute: 119 },
    ),
    "NPC узнал о результате до завершения проверки",
);
expectError(
    () => createInformationVerificationAwarenessRecord(
        verification,
        "npc-verifier",
        { id: "awareness-self-late", sourceType: "own_verification", acquiredAtMinute: 121 },
    ),
    "собственная проверка зафиксирована не в момент выполнения",
);
expectError(
    () => createInformationVerificationAwarenessRecord(
        verification,
        "npc-listener",
        { id: verification.id, sourceType: "conversation", sourceId: "conversation-44", acquiredAtMinute: 150 },
    ),
    "ID записи совпадает с ID проверки",
);

const original = { ...verification, evidenceProvenanceIds: [...verification.evidenceProvenanceIds] };
createInformationVerificationAwarenessRecord(verification, "npc-listener", {
    id: "awareness-immutable",
    sourceType: "document",
    sourceId: "document-1",
    acquiredAtMinute: 170,
});
assert(
    verification.outcome === original.outcome &&
    verification.verifierCharacterId === original.verifierCharacterId,
    "Фиксация осведомлённости не изменяет результат проверки: OK",
);

console.log("Осведомлённость проверяющего о собственной проверке: OK");
console.log("Получение результата другим NPC: OK");
console.log("Фиксация источника и времени получения: OK");
console.log("Проверка хронологии и принадлежности: OK");
console.log("Неизменность исходной проверки: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
