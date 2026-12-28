import { createInformationAssessment } from "./informationAssessment";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const firstAssessment = createInformationAssessment({
    id: "assessment-1",
    claimId: "claim-1",
    characterId: "npc-1",
    confidence: 35,
    assessedAtMinute: 100,
});
assert(firstAssessment.confidence === 35, "Создание индивидуальной оценки: OK");
assert(
    firstAssessment.previousAssessmentId === undefined,
    "Первичная оценка не имеет предыдущей версии: OK",
);

const revisedAssessment = createInformationAssessment(
    {
        id: "assessment-2",
        claimId: "claim-1",
        characterId: "npc-1",
        confidence: 82,
        assessedAtMinute: 150,
        revisionReason: "Получено независимое подтверждение.",
    },
    firstAssessment,
);
assert(
    revisedAssessment.previousAssessmentId === firstAssessment.id,
    "Связь с предыдущей версией оценки: OK",
);
assert(revisedAssessment.confidence === 82, "Изменение уверенности NPC: OK");
assert(
    firstAssessment.confidence === 35,
    "Предыдущая оценка остаётся неизменной: OK",
);
assert(
    revisedAssessment.revisionReason === "Получено независимое подтверждение.",
    "Сохранение причины пересмотра: OK",
);

for (const [label, input] of [
    ["пустой ID", { id: " ", claimId: "claim", characterId: "npc", confidence: 50, assessedAtMinute: 0 }],
    ["пустой ID утверждения", { id: "a", claimId: " ", characterId: "npc", confidence: 50, assessedAtMinute: 0 }],
    ["пустой ID персонажа", { id: "a", claimId: "claim", characterId: " ", confidence: 50, assessedAtMinute: 0 }],
    ["уверенность ниже диапазона", { id: "a", claimId: "claim", characterId: "npc", confidence: -1, assessedAtMinute: 0 }],
    ["уверенность выше диапазона", { id: "a", claimId: "claim", characterId: "npc", confidence: 101, assessedAtMinute: 0 }],
    ["нечисловая уверенность", { id: "a", claimId: "claim", characterId: "npc", confidence: Number.NaN, assessedAtMinute: 0 }],
    ["отрицательное время", { id: "a", claimId: "claim", characterId: "npc", confidence: 50, assessedAtMinute: -1 }],
    ["дробное время", { id: "a", claimId: "claim", characterId: "npc", confidence: 50, assessedAtMinute: 1.5 }],
    ["пустая причина", { id: "a", claimId: "claim", characterId: "npc", confidence: 50, assessedAtMinute: 0, revisionReason: " " }],
] as const) {
    let thrown = false;
    try {
        createInformationAssessment(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

for (const [label, previous, nextMinute] of [
    ["другое утверждение", { ...firstAssessment, claimId: "claim-2" }, 160],
    ["другой NPC", { ...firstAssessment, characterId: "npc-2" }, 160],
    ["время раньше предыдущей оценки", firstAssessment, 99],
    ["повторный ID", firstAssessment, 160],
] as const) {
    let thrown = false;
    try {
        createInformationAssessment(
            {
                id: label === "повторный ID" ? firstAssessment.id : "assessment-next",
                claimId: "claim-1",
                characterId: "npc-1",
                confidence: 60,
                assessedAtMinute: nextMinute,
            },
            previous,
        );
    } catch {
        thrown = true;
    }
    assert(thrown, `Проверка пересмотра: ${label}: OK`);
}

console.log("Создание индивидуальной оценки: OK");
console.log("Связь версий и неизменность истории: OK");
console.log("Сохранение причины пересмотра: OK");
console.log("Валидация уверенности и времени: OK");
console.log("Ограничения пересмотра: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
