import { createInformationMessage } from "./informationMessage";
import { createMessageDelivery } from "./messageDelivery";
import { createMessageExposureRecord } from "./messageExposureRecord";
import { createMessageKnowledgeAcquisition } from "./messageKnowledgeAcquisition";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const message = createInformationMessage({
    id: "message-news",
    authorType: "publication",
    authorId: "city-news",
    content: "В городе открылся парк. В субботу пройдёт фестиваль.",
    claimIds: ["claim-park-opened", "claim-festival"],
    createdAtMinute: 200,
});

const delivery = createMessageDelivery({
    id: "delivery-news",
    messageId: message.id,
    recipientCharacterId: "npc-anna",
    channel: "public_feed",
    deliveredAtMinute: 205,
}, message.createdAtMinute);

const exposure = createMessageExposureRecord({
    id: "exposure-news",
    exposureType: "read",
    exposedAtMinute: 215,
}, delivery, message);

const acquisition = createMessageKnowledgeAcquisition({
    provenanceIds: ["provenance-park", "provenance-festival"],
    knowledgeRecordIds: ["knowledge-park", "knowledge-festival"],
}, exposure, message);

assert(acquisition.provenanceRecords.length === 2, "Отдельное происхождение для каждого утверждения: OK");
assert(acquisition.knowledgeRecords.length === 2, "Отдельное получение каждого утверждения: OK");
assert(
    acquisition.provenanceRecords[0].claimId === "claim-park-opened" &&
    acquisition.provenanceRecords[1].claimId === "claim-festival",
    "Сохранение соответствия утверждениям сообщения: OK",
);
assert(
    acquisition.provenanceRecords.every((record) =>
        record.sourceType === "message" &&
        record.sourceId === message.id &&
        record.createdAtMinute === exposure.exposedAtMinute
    ),
    "Фиксация сообщения как источника и времени ознакомления: OK",
);
assert(
    acquisition.knowledgeRecords.every((record) =>
        record.characterId === exposure.characterId &&
        record.acquisitionMethod === "message" &&
        record.acquiredAtMinute === exposure.exposedAtMinute
    ),
    "Фиксация получателя и способа получения: OK",
);
assert(
    acquisition.knowledgeRecords[0].provenanceId === acquisition.provenanceRecords[0].id &&
    acquisition.knowledgeRecords[1].provenanceId === acquisition.provenanceRecords[1].id,
    "Связь каждой записи получения с её происхождением: OK",
);

let wrongMessageThrown = false;
const anotherMessage = createInformationMessage({
    id: "message-other",
    authorType: "publication",
    authorId: "city-news",
    content: "Другая новость.",
    claimIds: ["claim-other"],
    createdAtMinute: 200,
});
try {
    createMessageKnowledgeAcquisition({
        provenanceIds: ["provenance-other"],
        knowledgeRecordIds: ["knowledge-other"],
    }, exposure, anotherMessage);
} catch {
    wrongMessageThrown = true;
}
assert(wrongMessageThrown, "Запрет подмены версии сообщения: OK");

let wrongCountThrown = false;
try {
    createMessageKnowledgeAcquisition({
        provenanceIds: ["only-one"],
        knowledgeRecordIds: ["only-one"],
    }, exposure, message);
} catch {
    wrongCountThrown = true;
}
assert(wrongCountThrown, "Проверка количества ID для всех утверждений: OK");

let duplicateIdsThrown = false;
try {
    createMessageKnowledgeAcquisition({
        provenanceIds: ["same", "same"],
        knowledgeRecordIds: ["knowledge-one", "knowledge-two"],
    }, exposure, message);
} catch {
    duplicateIdsThrown = true;
}
assert(duplicateIdsThrown, "Запрет повторяющихся ID: OK");

let emptyIdThrown = false;
try {
    createMessageKnowledgeAcquisition({
        provenanceIds: ["provenance-one", " "],
        knowledgeRecordIds: ["knowledge-one", "knowledge-two"],
    }, exposure, message);
} catch {
    emptyIdThrown = true;
}
assert(emptyIdThrown, "Проверка непустых ID: OK");

console.log("Создание записей получения из прочитанного сообщения: OK");
console.log("Отдельное происхождение и получение для каждого утверждения: OK");
console.log("Связь источника, получателя и времени: OK");
console.log("Проверка версии сообщения и количества ID: OK");
console.log("Валидация идентификаторов: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
