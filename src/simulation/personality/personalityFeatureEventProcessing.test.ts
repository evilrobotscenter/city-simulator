import {
    createLifeEvent,
} from "../events/lifeEvent";
import {
    createIndividualPersonalityFeatureProfile,
} from "./individualPersonalityFeatureProfile";
import {
    generatePersonalityFeatureValues,
} from "./personalityFeatureGeneration";
import {
    getCharacterPersonalityFeatureHistory,
    resetPersonalityFeatureHistoryStore,
} from "./personalityFeatureHistoryStore";
import {
    processPersonalityFeatureLifeEvent,
    resetPersonalityFeatureEventProcessing,
} from "./personalityFeatureEventProcessing";
import type {
    PersonalityFeatureEventRule,
} from "./personalityFeatureEventRules";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
}
function assertThrows(action: () => void, message: string): void {
    let thrown = false;
    try { action(); } catch { thrown = true; }
    assert(thrown, message);
}
function makeProfile(characterId: string) {
    return createIndividualPersonalityFeatureProfile({
        characterId,
        features: generatePersonalityFeatureValues(`seed:${characterId}`),
        createdAtMinute: 0,
    });
}
function makeEvent(id = "event-feature-processing-1") {
    return createLifeEvent({
        id,
        type: "reconciliation",
        occurredAtMinute: 100,
        participantIds: ["npc-feature-a", "npc-feature-b"],
        source: "simulation",
        description: "Персонажи помирились после серьёзной ссоры.",
    });
}

console.log("=== ТЕСТЫ ОБРАБОТКИ ЖИЗНЕННЫХ СОБЫТИЙ ДЛЯ ПСИХОЛОГИЧЕСКИХ ОСОБЕННОСТЕЙ ===");

resetPersonalityFeatureHistoryStore();
resetPersonalityFeatureEventProcessing();

const event = makeEvent();
const profileA = makeProfile("npc-feature-a");
const profileB = makeProfile("npc-feature-b");
const originalA = profileA.features.emotionalGuardedness;
const originalB = profileB.features.emotionalGuardedness;
const rulesA: PersonalityFeatureEventRule[] = [
    {
        id: "reconciliation-guardedness-a",
        eventType: "reconciliation",
        featureId: "emotionalGuardedness",
        valueDelta: -10,
        description: "Примирение постепенно снижает эмоциональную закрытость.",
    },
];
const rulesB: PersonalityFeatureEventRule[] = [
    {
        id: "reconciliation-guardedness-b",
        eventType: "reconciliation",
        featureId: "emotionalGuardedness",
        valueDelta: 8,
        description: "Примирение укрепляет осторожность после прежнего конфликта.",
    },
];

const result = processPersonalityFeatureLifeEvent({
    event,
    participants: [
        { characterId: "npc-feature-a", profile: profileA, rules: rulesA },
        { characterId: "npc-feature-b", profile: profileB, rules: rulesB },
    ],
});
assert(!result.alreadyProcessed, "Первичная обработка не должна считаться повторной.");
assert(result.records.length === 2, "Для двух фактических изменений должны появиться две записи.");
assert(result.participants[0].profile.features.emotionalGuardedness === Math.max(0, originalA - 10), "Первый NPC должен получить своё изменение.");
assert(result.participants[1].profile.features.emotionalGuardedness === Math.min(100, originalB + 8), "Второй NPC должен получить своё изменение.");
assert(profileA.features.emotionalGuardedness === originalA, "Исходный профиль первого NPC не должен мутировать.");
assert(profileB.features.emotionalGuardedness === originalB, "Исходный профиль второго NPC не должен мутировать.");
assert(getCharacterPersonalityFeatureHistory("npc-feature-a").length === 1, "История первого NPC должна получить запись.");
assert(getCharacterPersonalityFeatureHistory("npc-feature-b").length === 1, "История второго NPC должна получить запись.");
console.log("Индивидуальные правила и пакетная запись истории: OK");

const duplicate = processPersonalityFeatureLifeEvent({
    event,
    participants: [
        { characterId: "npc-feature-a", profile: profileA, rules: rulesA },
    ],
});
assert(duplicate.alreadyProcessed, "Повторная обработка события должна блокироваться.");
assert(duplicate.records.length === 0, "Повторная обработка не должна создавать записи.");
assert(getCharacterPersonalityFeatureHistory("npc-feature-a").length === 1, "Повторная обработка не должна менять историю.");
console.log("Защита от повторной обработки события: OK");

resetPersonalityFeatureEventProcessing();
const beforeA = getCharacterPersonalityFeatureHistory("npc-feature-a").length;
assertThrows(
    () => processPersonalityFeatureLifeEvent({
        event: makeEvent("event-feature-processing-invalid"),
        participants: [
            {
                characterId: "npc-feature-a",
                profile: result.participants[0].profile,
                rules: [{
                    ...rulesA[0],
                    id: "wrong-event-rule",
                    eventType: "family_member_died",
                }],
            },
        ],
    }),
    "Несоответствие типа правила типу события должно отклоняться.",
);
assert(
    getCharacterPersonalityFeatureHistory("npc-feature-a").length === beforeA,
    "Ошибка валидации не должна оставлять частичную историю.",
);
console.log("Проверка соответствия правил и отсутствие частичной записи при ошибке: OK");

resetPersonalityFeatureEventProcessing();
const noChangeEvent = createLifeEvent({
    id: "event-feature-processing-no-change",
    type: "reconciliation",
    occurredAtMinute: 110,
    participantIds: ["npc-feature-a"],
    source: "simulation",
    description: "Повторное примирение.",
});
const noChangeProfile = createIndividualPersonalityFeatureProfile({
    characterId: "npc-feature-a",
    features: {
        ...result.participants[0].profile.features,
        emotionalGuardedness: 100,
    },
    createdAtMinute: 0,
});
const noChange = processPersonalityFeatureLifeEvent({
    event: noChangeEvent,
    participants: [{
        characterId: "npc-feature-a",
        profile: noChangeProfile,
        rules: [{
            ...rulesA[0],
            id: "guardedness-at-maximum",
            valueDelta: 10,
        }],
    }],
});
assert(noChange.records.length === 0, "Отсутствие фактического изменения не должно создавать запись.");
assert(noChange.participants[0].changedCount === 0, "Счётчик изменений должен быть нулевым.");
console.log("Событие без фактического изменения: OK");

resetPersonalityFeatureHistoryStore();
resetPersonalityFeatureEventProcessing();
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
