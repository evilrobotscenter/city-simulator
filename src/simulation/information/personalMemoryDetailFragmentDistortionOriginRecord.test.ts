import type { PersonalMemoryDetailFragmentDistortionRecord } from "./personalMemoryDetailFragmentDistortionRecord";
import {
    createPersonalMemoryDetailFragmentDistortionOriginRecord,
} from "./personalMemoryDetailFragmentDistortionOriginRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try {
        action();
    } catch {
        thrown = true;
    }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const distortion: PersonalMemoryDetailFragmentDistortionRecord = {
    id: "distortion-origin",
    reconstructionRecordId: "reconstruction-origin",
    fragmentRecallRecordId: "fragment-recall-origin",
    fragmentId: "fragment-origin",
    detailId: "detail-origin",
    memoryId: "memory-origin",
    characterId: "npc-origin",
    distortionType: "intrusion",
    trigger: "external_suggestion",
    distortedContent: "Сосед сказал, что встреча была вечером.",
    confidence: 85,
    distortedAtMinute: 120,
};

const suggestion = createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
    id: "origin-suggestion",
    sourceType: "conversation",
    sourceId: "conversation-42",
    role: "external_suggestion",
    recordedAtMinute: 120,
});
assert(suggestion.distortionRecordId === distortion.id, "Источник связан с конкретной версией искажения: OK");
assert(suggestion.characterId === distortion.characterId, "Владелец искажённого воспоминания сохранён: OK");
assert(suggestion.sourceId === "conversation-42", "Ссылка на источник сохраняется: OK");

const borrowedMemory = createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
    id: "origin-memory",
    sourceType: "personal_memory",
    sourceId: "another-memory",
    role: "borrowed_detail",
    recordedAtMinute: 125,
});
assert(borrowedMemory.sourceId !== distortion.memoryId, "Можно указать другое воспоминание как источник влияния: OK");

const unknown = createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
    id: "origin-unknown",
    sourceType: "unknown",
    role: "other",
    recordedAtMinute: 130,
});
assert(unknown.sourceId === undefined, "Неизвестный источник не получает выдуманный ID: OK");

expectError(
    () => createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
        id: "origin-missing-source",
        sourceType: "message",
        role: "external_suggestion",
        recordedAtMinute: 130,
    }),
    "для известного источника отсутствует ID",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
        id: "origin-fake-unknown",
        sourceType: "unknown",
        sourceId: "invented-source",
        role: "other",
        recordedAtMinute: 130,
    }),
    "неизвестный источник получил ID",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
        id: "origin-early",
        sourceType: "perception",
        sourceId: "perception-1",
        role: "association",
        recordedAtMinute: 119,
    }),
    "происхождение записано раньше искажения",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
        id: distortion.id,
        sourceType: "message",
        sourceId: "message-1",
        role: "external_suggestion",
        recordedAtMinute: 120,
    }),
    "ID происхождения совпадает с ID искажения",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
        id: "origin-invalid-role",
        sourceType: "message",
        sourceId: "message-1",
        role: "made_up" as "other",
        recordedAtMinute: 120,
    }),
    "неизвестная роль источника",
);

const originalDistortion = { ...distortion };
createPersonalMemoryDetailFragmentDistortionOriginRecord(distortion, {
    id: "origin-immutable",
    sourceType: "inference",
    sourceId: "inference-1",
    role: "other",
    recordedAtMinute: 140,
});
assert(
    distortion.distortedContent === originalDistortion.distortedContent &&
    distortion.confidence === originalDistortion.confidence &&
    distortion.distortedAtMinute === originalDistortion.distortedAtMinute,
    "Фиксация происхождения не изменяет искажение: OK",
);

console.log("Привязка источника к версии искажения: OK");
console.log("Поддержка нескольких типов источников: OK");
console.log("Различие известного и неизвестного источника: OK");
console.log("Проверка обязательности ID источника: OK");
console.log("Проверка времени и идентификаторов: OK");
console.log("Неизменность исходного искажения: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
