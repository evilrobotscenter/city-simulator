import {
    createPerceptionInterpretation,
} from "./perceptionInterpretation";
import { createPerceptionRecord } from "./perceptionRecord";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const perception = createPerceptionRecord({
    id: "perception-1",
    observerCharacterId: "npc-1",
    observedAtMinute: 100,
    modality: "visual",
    subjectType: "life_event",
    description: "Коллега резко отвернулся во время разговора.",
});

const interpretation = createPerceptionInterpretation(perception, {
    id: "interpretation-1",
    interpretation: "Он, вероятно, сердится на меня.",
    perceivedValence: -65,
    interpretedAtMinute: 105,
});
assert(interpretation.perceptionId === perception.id, "Связь с исходным восприятием: OK");
assert(interpretation.characterId === "npc-1", "Интерпретатор определяется наблюдателем: OK");
assert(interpretation.perceivedValence === -65, "Сохранение эмоциональной окраски: OK");

const positiveInterpretation = createPerceptionInterpretation(perception, {
    id: "interpretation-2",
    interpretation: "Он просто задумался.",
    perceivedValence: 10,
    interpretedAtMinute: 106,
});
assert(
    positiveInterpretation.perceptionId === interpretation.perceptionId &&
        positiveInterpretation.interpretation !== interpretation.interpretation,
    "Одно восприятие допускает разные интерпретации: OK",
);

for (const [label, input] of [
    ["пустой ID", { id: " ", interpretation: "Смысл", perceivedValence: 0, interpretedAtMinute: 105 }],
    ["пустая интерпретация", { id: "i", interpretation: " ", perceivedValence: 0, interpretedAtMinute: 105 }],
    ["слишком низкая окраска", { id: "i", interpretation: "Смысл", perceivedValence: -101, interpretedAtMinute: 105 }],
    ["слишком высокая окраска", { id: "i", interpretation: "Смысл", perceivedValence: 101, interpretedAtMinute: 105 }],
    ["дробное время", { id: "i", interpretation: "Смысл", perceivedValence: 0, interpretedAtMinute: 105.5 }],
    ["время до восприятия", { id: "i", interpretation: "Смысл", perceivedValence: 0, interpretedAtMinute: 99 }],
] as const) {
    let thrown = false;
    try {
        createPerceptionInterpretation(perception, input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

let invalidPerceptionThrown = false;
try {
    createPerceptionInterpretation(null as never, {
        id: "i",
        interpretation: "Смысл",
        perceivedValence: 0,
        interpretedAtMinute: 105,
    });
} catch {
    invalidPerceptionThrown = true;
}
assert(invalidPerceptionThrown, "Отклонение отсутствующего восприятия: OK");

console.log("Создание интерпретации восприятия: OK");
console.log("Привязка к наблюдавшему NPC: OK");
console.log("Разные интерпретации одного восприятия: OK");
console.log("Валидация эмоциональной окраски и времени: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
