import {
    createSourceReliabilityAssessment,
} from "./sourceReliabilityAssessment";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const firstAssessment = createSourceReliabilityAssessment({
    id: "source-assessment-1",
    sourceId: "npc-source-1",
    sourceType: "character",
    evaluatorCharacterId: "npc-listener-1",
    perceivedReliability: 40,
    assessedAtMinute: 100,
});
assert(
    firstAssessment.perceivedReliability === 40,
    "Создание индивидуальной оценки источника: OK",
);
assert(
    firstAssessment.previousAssessmentId === undefined,
    "Первичная оценка не имеет предыдущей версии: OK",
);

const revisedAssessment = createSourceReliabilityAssessment(
    {
        id: "source-assessment-2",
        sourceId: "npc-source-1",
        sourceType: "character",
        evaluatorCharacterId: "npc-listener-1",
        perceivedReliability: 85,
        assessedAtMinute: 180,
        assessmentReason: "Несколько ранее сообщённых сведений подтвердились.",
    },
    firstAssessment,
);
assert(
    revisedAssessment.previousAssessmentId === firstAssessment.id,
    "Связь с предыдущей оценкой источника: OK",
);
assert(
    revisedAssessment.perceivedReliability === 85,
    "Пересмотр воспринимаемой надёжности: OK",
);
assert(
    firstAssessment.perceivedReliability === 40,
    "Предыдущая оценка источника остаётся неизменной: OK",
);
assert(
    revisedAssessment.assessmentReason !== undefined,
    "Сохранение причины оценки: OK",
);

const otherNpcAssessment = createSourceReliabilityAssessment({
    id: "source-assessment-3",
    sourceId: "npc-source-1",
    sourceType: "character",
    evaluatorCharacterId: "npc-listener-2",
    perceivedReliability: 15,
    assessedAtMinute: 180,
});
assert(
    otherNpcAssessment.perceivedReliability !== revisedAssessment.perceivedReliability,
    "Разные NPC могут по-разному оценивать один источник: OK",
);

for (const [label, input] of [
    ["пустой ID", { id: " ", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: 50, assessedAtMinute: 0 }],
    ["пустой ID источника", { id: "a", sourceId: " ", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: 50, assessedAtMinute: 0 }],
    ["неизвестный тип источника", { id: "a", sourceId: "source", sourceType: "alien", evaluatorCharacterId: "npc", perceivedReliability: 50, assessedAtMinute: 0 }],
    ["пустой ID оценщика", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: " ", perceivedReliability: 50, assessedAtMinute: 0 }],
    ["значение ниже диапазона", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: -1, assessedAtMinute: 0 }],
    ["значение выше диапазона", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: 101, assessedAtMinute: 0 }],
    ["нечисловое значение", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: Number.NaN, assessedAtMinute: 0 }],
    ["отрицательное время", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: 50, assessedAtMinute: -1 }],
    ["дробное время", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: 50, assessedAtMinute: 1.5 }],
    ["пустая причина", { id: "a", sourceId: "source", sourceType: "character", evaluatorCharacterId: "npc", perceivedReliability: 50, assessedAtMinute: 0, assessmentReason: " " }],
] as const) {
    let thrown = false;
    try {
        createSourceReliabilityAssessment(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

for (const [label, previous, nextMinute] of [
    ["другой источник", { ...firstAssessment, sourceId: "source-2" }, 200],
    ["другой тип источника", { ...firstAssessment, sourceType: "document" as const }, 200],
    ["другой оценивающий NPC", { ...firstAssessment, evaluatorCharacterId: "npc-2" }, 200],
    ["время раньше предыдущей оценки", firstAssessment, 99],
    ["повторный ID", firstAssessment, 200],
] as const) {
    let thrown = false;
    try {
        createSourceReliabilityAssessment(
            {
                id: label === "повторный ID" ? firstAssessment.id : "source-assessment-next",
                sourceId: "npc-source-1",
                sourceType: "character",
                evaluatorCharacterId: "npc-listener-1",
                perceivedReliability: 60,
                assessedAtMinute: nextMinute,
            },
            previous,
        );
    } catch {
        thrown = true;
    }
    assert(thrown, `Проверка пересмотра: ${label}: OK`);
}

console.log("Создание индивидуальной оценки источника: OK");
console.log("Пересмотр и неизменность истории: OK");
console.log("Разные оценки одного источника разными NPC: OK");
console.log("Валидация полей и диапазона: OK");
console.log("Ограничения пересмотра: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
