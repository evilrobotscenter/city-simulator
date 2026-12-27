import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import type { LifeEventInput } from "./lifeEvent";
import { createLifeStory } from "./lifeStory";
import { buildLifeStoriesForEvent } from "./lifeStoryBuilder";
import {
    addLifeStory,
    getLifeStoryById,
    getLifeStoryCount,
    resetLifeStoryStore,
} from "./lifeStoryStore";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function makeEvent(
    id: string,
    participantIds: string[],
    occurredAtMinute: number,
): LifeEventInput {
    return {
        id,
        type: "met_person",
        occurredAtMinute,
        participantIds,
        source: "simulation",
        description: id,
    };
}

function runTests(): void {
    const manual = createLifeStory({
        id: "manual-model",
        title: "Ручная история",
        description: "Создана вручную.",
        participantIds: ["alice"],
        eventIds: ["event-manual"],
    });
    assert(manual.origin === "manual", "Происхождение по умолчанию должно быть manual.");

    const automatic = createLifeStory({
        id: "automatic-model",
        title: "Автоматическая история",
        description: "Создана симуляцией.",
        participantIds: ["alice"],
        eventIds: ["event-auto"],
        origin: "automatic",
    });
    assert(automatic.origin === "automatic", "Явное происхождение automatic должно сохраняться.");

    let invalidOriginRejected = false;
    try {
        createLifeStory({
            id: "invalid-origin",
            title: "Некорректная история",
            description: "Проверка валидации.",
            participantIds: ["alice"],
            eventIds: ["event-invalid"],
            origin: "unknown" as "manual",
        });
    } catch {
        invalidOriginRejected = true;
    }
    assert(invalidOriginRejected, "Неизвестное происхождение должно отклоняться.");

    resetLifeEventStore();
    resetLifeStoryStore();

    addLifeEvent(makeEvent("manual-ab", ["alice", "bob"], 10));
    addLifeEvent(makeEvent("manual-ac", ["alice", "carol"], 20));
    addLifeEvent(makeEvent("link-bc", ["bob", "carol"], 30));

    addLifeStory({
        id: "handmade-ab",
        title: "Ручная история Анны и Бориса",
        description: "Авторская история.",
        participantIds: ["alice", "bob"],
        eventIds: ["manual-ab"],
        origin: "manual",
    });
    addLifeStory({
        id: "scripted-ac",
        title: "Сюжетная история Анны и Виктора",
        description: "История из сценария.",
        participantIds: ["alice", "carol"],
        eventIds: ["manual-ac"],
        origin: "script",
    });

    const result = buildLifeStoriesForEvent("link-bc");
    assert(
        result.createdStoryIds.length === 1,
        "Связывающее событие должно создать отдельную автоматическую историю.",
    );
    assert(
        getLifeStoryById("handmade-ab")?.eventIds.join(",") === "manual-ab",
        "Ручная история не должна изменяться.",
    );
    assert(
        getLifeStoryById("scripted-ac")?.eventIds.join(",") === "manual-ac",
        "Сюжетная история не должна изменяться.",
    );
    assert(
        getLifeStoryById(result.storyIds[0])?.origin === "automatic",
        "Builder должен создавать истории с происхождением automatic.",
    );
    assert(
        getLifeStoryCount() === 3,
        "Две исходные истории и новая автоматическая история должны сохраниться.",
    );

    resetLifeEventStore();
    resetLifeStoryStore();
    console.log("Происхождение жизненных историй и защита ручных историй: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
