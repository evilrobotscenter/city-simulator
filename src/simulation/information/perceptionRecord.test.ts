import { createPerceptionRecord } from "./perceptionRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const perception = createPerceptionRecord({
    id: "perception-1",
    observerCharacterId: "npc-1",
    observedAtMinute: 240,
    modality: "visual",
    subjectType: "life_event",
    subjectId: "event-1",
    relatedLifeEventId: "event-1",
    description: "Двое людей спорят возле входа.",
});
assert(perception.id === "perception-1", "Создание записи восприятия: OK");
assert(perception.observerCharacterId === "npc-1", "Сохранение наблюдающего NPC: OK");
assert(perception.modality === "visual", "Сохранение способа восприятия: OK");
assert(perception.subjectId === "event-1", "Связь с воспринимаемым объектом: OK");

const unknownSubject = createPerceptionRecord({
    id: "perception-2",
    observerCharacterId: "npc-2",
    observedAtMinute: 300,
    modality: "auditory",
    subjectType: "unknown",
    description: "За стеной слышен громкий разговор.",
});
assert(
    unknownSubject.subjectId === undefined,
    "Восприятие без установленного объекта: OK",
);
assert(
    unknownSubject.relatedLifeEventId === undefined,
    "Отсутствие необязательной связи с событием: OK",
);

for (const [label, input] of [
    ["пустой ID", { id: " ", observerCharacterId: "npc", observedAtMinute: 0, modality: "visual", subjectType: "unknown", description: "Звук" }],
    ["пустой наблюдатель", { id: "p", observerCharacterId: " ", observedAtMinute: 0, modality: "visual", subjectType: "unknown", description: "Звук" }],
    ["отрицательное время", { id: "p", observerCharacterId: "npc", observedAtMinute: -1, modality: "visual", subjectType: "unknown", description: "Звук" }],
    ["дробное время", { id: "p", observerCharacterId: "npc", observedAtMinute: 1.5, modality: "visual", subjectType: "unknown", description: "Звук" }],
    ["неизвестный способ", { id: "p", observerCharacterId: "npc", observedAtMinute: 0, modality: "telepathy", subjectType: "unknown", description: "Звук" }],
    ["неизвестный тип объекта", { id: "p", observerCharacterId: "npc", observedAtMinute: 0, modality: "visual", subjectType: "portal", description: "Звук" }],
    ["пустой ID объекта", { id: "p", observerCharacterId: "npc", observedAtMinute: 0, modality: "visual", subjectType: "character", subjectId: " ", description: "Человек" }],
    ["пустой ID события", { id: "p", observerCharacterId: "npc", observedAtMinute: 0, modality: "visual", subjectType: "life_event", relatedLifeEventId: " ", description: "Событие" }],
    ["пустое описание", { id: "p", observerCharacterId: "npc", observedAtMinute: 0, modality: "visual", subjectType: "unknown", description: " " }],
] as const) {
    let thrown = false;
    try {
        createPerceptionRecord(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

console.log("Создание записи восприятия: OK");
console.log("Сохранение наблюдающего NPC и способа восприятия: OK");
console.log("Восприятие без установленного объекта: OK");
console.log("Необязательная связь с жизненным событием: OK");
console.log("Валидация полей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
