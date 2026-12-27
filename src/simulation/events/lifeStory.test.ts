import {
    createLifeStory,
    type LifeStoryInput,
} from "./lifeStory";

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(action: () => void, message: string): void {
    let thrown = false;

    try {
        action();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

function makeInput(overrides: Partial<LifeStoryInput> = {}): LifeStoryInput {
    return {
        id: "story-anna-boris",
        title: "История отношений Анны и Бориса",
        description: "От первого знакомства до создания семьи.",
        participantIds: ["npc-anna", "npc-boris"],
        eventIds: [
            "event-first-meeting",
            "event-became-friends",
            "event-started-relationship",
            "event-marriage",
        ],
        ...overrides,
    };
}

console.log("=== ТЕСТЫ МОДЕЛИ ЖИЗНЕННОЙ ИСТОРИИ ===");

const story = createLifeStory(makeInput());
assert(
    story.id === "story-anna-boris" &&
        story.title === "История отношений Анны и Бориса" &&
        story.description === "От первого знакомства до создания семьи.",
    "Основные поля истории должны сохраняться.",
);
console.log("Основные поля истории: OK");

assert(
    story.participantIds.length === 2 &&
        story.participantIds[0] === "npc-anna" &&
        story.eventIds.length === 4 &&
        story.eventIds[0] === "event-first-meeting" &&
        story.eventIds[3] === "event-marriage",
    "Участники и события должны сохраняться в заданном порядке.",
);
console.log("Участники и хронологический порядок событий: OK");

const normalized = createLifeStory(makeInput({
    id: " story-one ",
    title: " Название ",
    description: " Описание ",
    participantIds: [" npc-one ", " npc-two "],
    eventIds: [" event-one ", " event-two "],
}));
assert(
    normalized.id === "story-one" &&
        normalized.title === "Название" &&
        normalized.description === "Описание" &&
        normalized.participantIds[0] === "npc-one" &&
        normalized.eventIds[1] === "event-two",
    "Строковые значения должны нормализоваться.",
);
console.log("Нормализация строк: OK");

assertThrows(
    () => createLifeStory(makeInput({ id: " " })),
    "Пустой ID истории должен отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({ title: " " })),
    "Пустое название должно отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({ description: " " })),
    "Пустое описание должно отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({ participantIds: [] })),
    "История без участников должна отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({ eventIds: [] })),
    "История без событий должна отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({
        participantIds: ["npc-one", "npc-one"],
    })),
    "Повторяющиеся участники должны отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({
        eventIds: ["event-one", "event-one"],
    })),
    "Повторяющиеся события внутри одной истории должны отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({
        participantIds: ["npc-one", " "],
    })),
    "Пустой ID участника должен отклоняться.",
);
assertThrows(
    () => createLifeStory(makeInput({
        eventIds: ["event-one", " "],
    })),
    "Пустой ID события должен отклоняться.",
);
console.log("Валидация обязательных полей и ID: OK");

const originalParticipants = ["npc-one", "npc-two"];
const originalEvents = ["event-one", "event-two"];
const copied = createLifeStory(makeInput({
    participantIds: originalParticipants,
    eventIds: originalEvents,
}));
originalParticipants[0] = "npc-changed";
originalEvents[0] = "event-changed";
assert(
    copied.participantIds[0] === "npc-one" &&
        copied.eventIds[0] === "event-one",
    "История не должна зависеть от исходных массивов.",
);
console.log("Независимость копий массивов: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
