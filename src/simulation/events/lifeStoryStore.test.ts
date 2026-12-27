import {
    addLifeStory,
    getAllLifeStories,
    getLifeStoriesByEvent,
    getLifeStoriesByParticipant,
    getLifeStoryById,
    getLifeStoryCount,
    removeLifeStory,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import type { LifeStoryInput } from "./lifeStory";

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

function makeStory(overrides: Partial<LifeStoryInput> = {}): LifeStoryInput {
    return {
        id: "story-1",
        title: "История отношений",
        description: "История знакомства и отношений двух персонажей.",
        participantIds: ["character-1", "character-2"],
        eventIds: ["event-meeting", "event-friendship", "event-marriage"],
        ...overrides,
    };
}

function runTests(): void {
    resetLifeStoryStore();

    addLifeStory(makeStory());
    addLifeStory(makeStory({
        id: "story-2",
        title: "История карьеры",
        description: "Профессиональный путь персонажа.",
        participantIds: ["character-1"],
        eventIds: ["event-first-job", "event-promotion"],
    }));
    addLifeStory(makeStory({
        id: "story-3",
        title: "История дружбы",
        description: "История дружбы двух персонажей.",
        participantIds: ["character-2", "character-3"],
        eventIds: ["event-meeting", "event-trip"],
    }));

    assert(
        getLifeStoryCount() === 3,
        "Количество историй должно быть равно трём.",
    );
    console.log("Добавление и подсчёт историй: OK");

    assert(
        getAllLifeStories().map((story) => story.id).join(",") ===
            "story-1,story-2,story-3",
        "Все истории должны возвращаться в порядке добавления.",
    );
    console.log("Получение всех историй: OK");

    const participantStories = getLifeStoriesByParticipant("character-1");
    assert(
        participantStories.length === 2 &&
            participantStories[0].id === "story-1" &&
            participantStories[1].id === "story-2",
        "Поиск по участнику должен возвращать все его истории.",
    );
    assert(
        getLifeStoriesByParticipant("character-3").length === 1,
        "История должна находиться у каждого своего участника.",
    );
    console.log("Поиск по участнику: OK");

    const eventStories = getLifeStoriesByEvent("event-meeting");
    assert(
        eventStories.length === 2 &&
            eventStories[0].id === "story-1" &&
            eventStories[1].id === "story-3",
        "Одно событие должно находиться в нескольких историях.",
    );
    console.log("Поиск по событию и повторное использование события: OK");

    assert(
        getLifeStoryById("story-2")?.title === "История карьеры",
        "Поиск по ID должен возвращать историю.",
    );
    assert(
        getLifeStoryById("missing") === undefined,
        "Для неизвестного ID должно возвращаться undefined.",
    );
    console.log("Поиск по ID: OK");

    assertThrows(
        () => addLifeStory(makeStory()),
        "Повторный ID истории должен отклоняться.",
    );
    console.log("Защита от дублирующихся ID: OK");

    const copy = getLifeStoryById("story-1");
    assert(copy !== undefined, "Копия истории должна существовать.");
    (copy.participantIds as string[]).push("intruder");
    (copy.eventIds as string[]).push("event-intruder");

    const stored = getLifeStoryById("story-1");
    assert(
        stored?.participantIds.length === 2 &&
            stored.eventIds.length === 3,
        "Изменение возвращённой копии не должно менять хранилище.",
    );
    console.log("Независимость возвращаемых копий: OK");

    assertThrows(
        () => getLifeStoryById(" "),
        "Пустой ID истории должен отклоняться.",
    );
    assertThrows(
        () => getLifeStoriesByParticipant(" "),
        "Пустой ID участника должен отклоняться.",
    );
    assertThrows(
        () => getLifeStoriesByEvent(" "),
        "Пустой ID события должен отклоняться.",
    );
    console.log("Валидация поисковых параметров: OK");

    assert(
        removeLifeStory("story-1"),
        "Существующая история должна удаляться.",
    );
    assert(
        !removeLifeStory("story-1"),
        "Повторное удаление должно вернуть false.",
    );
    assert(
        getLifeStoryCount() === 2,
        "После удаления должно остаться две истории.",
    );
    console.log("Удаление истории: OK");

    resetLifeStoryStore();
    assert(
        getLifeStoryCount() === 0,
        "Сброс должен очистить хранилище.",
    );
    console.log("Сброс хранилища: OK");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА ЖИЗНЕННЫХ ИСТОРИЙ ===");
runTests();
