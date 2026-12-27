import type { LifeEventInput } from "./lifeEvent";
import type { LifeStoryInput } from "./lifeStory";
import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import { mergeLifeStoriesForLinkingEvent } from "./lifeStoryMerge";
import {
    addLifeStory,
    getLifeStoryById,
    getLifeStoryCount,
    registerLifeStoryIdRedirect,
    removeLifeStory,
    resetLifeStoryStore,
    resolveLifeStoryId,
} from "./lifeStoryStore";

function assert(condition: unknown, message: string): asserts condition {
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

function makeEvent(
    id: string,
    type: LifeEventInput["type"],
    occurredAtMinute: number,
    participantIds: string[],
): LifeEventInput {
    return {
        id,
        type,
        occurredAtMinute,
        participantIds,
        source: "simulation",
        description: id,
    };
}

function makeStory(
    id: string,
    title: string,
    participantIds: string[],
    eventIds: string[],
): LifeStoryInput {
    return {
        id,
        title,
        description: `Описание ${id}`,
        participantIds,
        eventIds,
        origin: "automatic",
    };
}

function runTests(): void {
    resetLifeEventStore();
    resetLifeStoryStore();

    addLifeEvent(makeEvent("event-ab", "met_person", 200, ["alice", "bob"]));
    addLifeEvent(makeEvent("event-ac", "became_friends", 100, ["alice", "carol"]));
    addLifeEvent(makeEvent("event-shared", "serious_conflict", 250, ["alice", "bob"]));
    addLifeEvent(makeEvent("event-bc", "reconciliation", 300, ["bob", "carol"]));
    addLifeEvent(makeEvent("event-unrelated", "major_social_event", 350, ["bob", "carol"]));
    addLifeEvent(makeEvent("event-not-linking", "met_person", 360, ["alice", "dave"]));

    addLifeStory(makeStory(
        "story-ab",
        "История Анны и Бориса",
        ["alice", "bob"],
        ["event-ab", "event-shared"],
    ));
    addLifeStory(makeStory(
        "story-ac",
        "История Анны и Виктора",
        ["alice", "carol"],
        ["event-ac", "event-shared"],
    ));

    registerLifeStoryIdRedirect("legacy-story-ab", "story-ab");

    assertThrows(
        () => mergeLifeStoriesForLinkingEvent(
            "event-unrelated",
            "story-ab",
            "story-ac",
        ),
        "Событие не из отношений не должно объединять истории.",
    );
    assert(
        getLifeStoryCount() === 2 &&
            getLifeStoryById("story-ab") !== undefined &&
            getLifeStoryById("story-ac") !== undefined,
        "После отказа состояние обеих историй должно остаться неизменным.",
    );

    assertThrows(
        () => mergeLifeStoriesForLinkingEvent(
            "event-not-linking",
            "story-ab",
            "story-ac",
        ),
        "Событие, не связывающее отдельные ветви участников, должно отклоняться.",
    );
    assert(
        getLifeStoryCount() === 2,
        "Неудачная проверка прямой связи не должна менять хранилище.",
    );
    console.log("Проверка допустимости связывающего события: OK");

    const result = mergeLifeStoriesForLinkingEvent(
        "event-bc",
        "story-ab",
        "story-ac",
    );

    assert(
        result.primaryStoryId === "story-ac" &&
            result.redirectedStoryId === "story-ab" &&
            !result.alreadyMerged,
        "Основной должна стать история с самым ранним событием.",
    );
    assert(
        result.story.title === "История Анны и Виктора",
        "Название и описание основной истории должны сохраниться.",
    );
    assert(
        result.story.participantIds.join(",") === "alice,carol,bob",
        "Итоговая история должна содержать объединение участников и участников связывающего события.",
    );
    assert(
        result.story.eventIds.join(",") ===
            "event-ac,event-ab,event-shared,event-bc",
        "События должны быть объединены без дубликатов и отсортированы по времени.",
    );
    assert(
        getLifeStoryCount() === 1 &&
            getLifeStoryById("story-ab")?.id === "story-ac",
        "Вторая история должна исчезнуть, а её ID — перенаправляться на основную.",
    );
    assert(
        getLifeStoryById("legacy-story-ab")?.id === "story-ac" &&
            resolveLifeStoryId("legacy-story-ab") === "story-ac",
        "Старые перенаправления на объединённую историю должны продолжить работать.",
    );
    console.log("Объединение участников и событий: OK");
    console.log("Сохранение основного ID и перенаправление второго: OK");

    const repeated = mergeLifeStoriesForLinkingEvent(
        "event-bc",
        "story-ab",
        "story-ac",
    );
    assert(
        repeated.alreadyMerged &&
            repeated.primaryStoryId === "story-ac" &&
            getLifeStoryCount() === 1,
        "Повторное объединение по старым ID не должно менять результат.",
    );
    console.log("Идемпотентность повторного объединения: OK");

    assert(
        removeLifeStory("story-ac"),
        "Финальную автоматическую историю должно быть возможно удалить.",
    );
    assert(
        resolveLifeStoryId("legacy-story-ab") === "legacy-story-ab" &&
            resolveLifeStoryId("story-ab") === "story-ab" &&
            getLifeStoryById("legacy-story-ab") === undefined,
        "Удаление конечной истории должно очистить всю цепочку перенаправлений без висячих ссылок.",
    );
    addLifeStory(makeStory(
        "legacy-story-ab",
        "Повторно используемый ID",
        ["alice"],
        ["event-reused"],
    ));
    assert(
        getLifeStoryById("legacy-story-ab")?.id === "legacy-story-ab",
        "После очистки перенаправления старый ID снова должен быть доступен.",
    );
    console.log("Очистка цепочки перенаправлений при удалении цели: OK");

    resetLifeStoryStore();
    resetLifeEventStore();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

console.log("=== ТЕСТЫ ОБЪЕДИНЕНИЯ ЖИЗНЕННЫХ ИСТОРИЙ ===");
runTests();
