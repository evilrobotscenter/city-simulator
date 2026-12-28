import {
    createInformationKnowledgeRecord,
} from "./informationKnowledgeRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const firstAcquisition = createInformationKnowledgeRecord({
    id: "knowledge-1",
    claimId: "claim-1",
    characterId: "npc-1",
    provenanceId: "provenance-1",
    acquisitionMethod: "conversation",
    acquiredAtMinute: 100,
});

assert(firstAcquisition.claimId === "claim-1", "Связь с утверждением: OK");
assert(firstAcquisition.characterId === "npc-1", "Связь с получателем: OK");
assert(firstAcquisition.provenanceId === "provenance-1", "Сохранение происхождения: OK");
assert(firstAcquisition.acquisitionMethod === "conversation", "Сохранение способа получения: OK");

const repeatedAcquisition = createInformationKnowledgeRecord({
    id: "knowledge-2",
    claimId: "claim-1",
    characterId: "npc-1",
    provenanceId: "provenance-2",
    acquisitionMethod: "document",
    acquiredAtMinute: 150,
});
assert(
    repeatedAcquisition.id !== firstAcquisition.id &&
    repeatedAcquisition.provenanceId !== firstAcquisition.provenanceId,
    "Повторное получение из другого источника создаёт отдельную запись: OK",
);
assert(
    repeatedAcquisition.claimId === firstAcquisition.claimId &&
    repeatedAcquisition.characterId === firstAcquisition.characterId,
    "Отдельные получения могут относиться к тому же NPC и утверждению: OK",
);

const normalized = createInformationKnowledgeRecord({
    id: " knowledge-3 ",
    claimId: " claim-2 ",
    characterId: " npc-2 ",
    provenanceId: " provenance-3 ",
    acquisitionMethod: "direct_observation",
    acquiredAtMinute: 0,
});
assert(
    normalized.id === "knowledge-3" &&
    normalized.claimId === "claim-2" &&
    normalized.characterId === "npc-2" &&
    normalized.provenanceId === "provenance-3",
    "Нормализация идентификаторов: OK",
);

for (const [label, input] of [
    ["пустой ID записи", { id: " ", claimId: "claim", characterId: "npc", provenanceId: "source", acquisitionMethod: "other", acquiredAtMinute: 0 }],
    ["пустой ID утверждения", { id: "record", claimId: " ", characterId: "npc", provenanceId: "source", acquisitionMethod: "other", acquiredAtMinute: 0 }],
    ["пустой ID персонажа", { id: "record", claimId: "claim", characterId: " ", provenanceId: "source", acquisitionMethod: "other", acquiredAtMinute: 0 }],
    ["пустой ID происхождения", { id: "record", claimId: "claim", characterId: "npc", provenanceId: " ", acquisitionMethod: "other", acquiredAtMinute: 0 }],
    ["неизвестный способ", { id: "record", claimId: "claim", characterId: "npc", provenanceId: "source", acquisitionMethod: "telepathy", acquiredAtMinute: 0 }],
    ["отрицательное время", { id: "record", claimId: "claim", characterId: "npc", provenanceId: "source", acquisitionMethod: "other", acquiredAtMinute: -1 }],
    ["дробное время", { id: "record", claimId: "claim", characterId: "npc", provenanceId: "source", acquisitionMethod: "other", acquiredAtMinute: 1.5 }],
] as const) {
    let thrown = false;
    try {
        createInformationKnowledgeRecord(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

console.log("Создание записи получения информации: OK");
console.log("Связи с утверждением, NPC и происхождением: OK");
console.log("Повторное получение создаёт отдельную запись: OK");
console.log("Нормализация идентификаторов: OK");
console.log("Валидация полей и времени: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
