import {
    addLifeStory,
    archiveLifeStory,
    addLifeEventToStory,
    addLifeStoryParticipant,
    getAllLifeStories,
    getLifeStoriesByEvent,
    getLifeStoriesByParticipant,
    getLifeStoryById,
    getLifeStoryCount,
    removeLifeEventFromStory,
    removeLifeStoryParticipant,
    removeLifeStory,
    resolveLifeStoryId,
    registerLifeStoryIdRedirect,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import { addLifeEvent, getLifeEventById, retractLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import type { LifeEventInput } from "./lifeEvent";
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

function makeEvent(overrides: Partial<LifeEventInput> = {}): LifeEventInput {
    return {
        id: "event-new",
        type: "personal_milestone",
        occurredAtMinute: 150,
        participantIds: ["character-1"],
        source: "simulation",
        description: "Значимое событие в жизни персонажа.",
        ...overrides,
    };
}

function runTests(): void {
    resetLifeStoryStore();
    resetLifeEventStore();

    addLifeStory(makeStory({ origin: "automatic" }));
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

    addLifeStory(makeStory({
        id: "redirect-source",
        title: "Исходная история",
        eventIds: ["event-source"],
        origin: "automatic",
    }));
    addLifeStory(makeStory({
        id: "redirect-target",
        title: "Основная история",
        eventIds: ["event-target"],
        origin: "automatic",
    }));
    assert(
        removeLifeStory("redirect-source"),
        "Перед перенаправлением исходная история должна быть удалена после переноса её данных.",
    );
    registerLifeStoryIdRedirect("redirect-source", "redirect-target");
    assert(
        resolveLifeStoryId("redirect-source") === "redirect-target",
        "Устаревший ID должен разрешаться в актуальный ID.",
    );
    assert(
        getLifeStoryById("redirect-source")?.id === "redirect-target",
        "Поиск по устаревшему ID должен возвращать основную историю.",
    );
    assertThrows(
        () => addLifeStory(makeStory({
            id: "redirect-source",
            title: "Конфликтующая новая история",
            origin: "automatic",
        })),
        "Зарезервированный перенаправлением ID нельзя повторно использовать для новой истории.",
    );
    assertThrows(
        () => registerLifeStoryIdRedirect("redirect-source", "story-1"),
        "Повторная регистрация одного устаревшего ID должна отклоняться.",
    );
    assertThrows(
        () => registerLifeStoryIdRedirect("redirect-cycle", "redirect-cycle"),
        "Перенаправление ID на самого себя должно отклоняться.",
    );
    assertThrows(
        () => registerLifeStoryIdRedirect("redirect-missing", "missing-target"),
        "Перенаправление на несуществующую историю должно отклоняться.",
    );
    assert(
        removeLifeStory("redirect-target"),
        "Целевая история должна удаляться после проверки перенаправления.",
    );
    assert(
        resolveLifeStoryId("redirect-source") === "redirect-source",
        "Удаление целевой истории должно очищать ведущие к ней перенаправления.",
    );
    console.log("Перенаправление устаревших ID: OK");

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

    assertThrows(
        () => removeLifeStory("story-2"),
        "Ручную историю нельзя физически удалять.",
    );
    assert(
        archiveLifeStory("story-2", "История заменена более полной записью.", 500),
        "Ручная история должна архивироваться без удаления.",
    );
    assert(
        getLifeStoryById("story-2")?.status === "archived" &&
            getLifeStoryById("story-2")?.archive?.reason === "История заменена более полной записью.",
        "Архивная история должна оставаться доступной для чтения с причиной архивации.",
    );
    assert(
        getAllLifeStories().some((story) => story.id === "story-2" && story.status === "archived") &&
            getLifeStoriesByParticipant("character-1").some((story) => story.id === "story-2") &&
            getLifeStoriesByEvent("event-first-job").some((story) => story.id === "story-2"),
        "Архивные истории должны оставаться доступными во всех операциях чтения.",
    );
    assertThrows(
        () => addLifeEventToStory("story-2", "event-new"),
        "В архивную историю нельзя добавлять события.",
    );
    assertThrows(
        () => removeLifeEventFromStory("story-2", "event-first-job"),
        "Из архивной истории нельзя удалять события.",
    );
    assertThrows(
        () => addLifeStoryParticipant("story-2", "character-3"),
        "В архивную историю нельзя добавлять участников.",
    );
    assertThrows(
        () => removeLifeStoryParticipant("story-2", "character-1"),
        "Из архивной истории нельзя удалять участников.",
    );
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
    console.log("Защита ручных историй и архивация: OK");
    console.log("Удаление восстановимой автоматической истории: OK");

    resetLifeStoryStore();
    assert(
        resolveLifeStoryId("redirect-source") === "redirect-source",
        "Сброс должен очищать также перенаправления ID.",
    );
    assert(
        getLifeStoryCount() === 0,
        "Сброс должен очистить хранилище.",
    );
    console.log("Сброс хранилища: OK");

    // Проверка операций изменения историй на реально зарегистрированных событиях.
    resetLifeStoryStore();
    resetLifeEventStore();

    addLifeEvent(makeEvent({
        id: "event-early",
        occurredAtMinute: 50,
        description: "Раннее событие.",
    }));
    addLifeEvent(makeEvent({
        id: "event-middle",
        occurredAtMinute: 100,
        description: "Событие в середине.",
    }));
    addLifeEvent(makeEvent({
        id: "event-late",
        occurredAtMinute: 200,
        description: "Позднее событие.",
    }));
    addLifeEvent(makeEvent({
        id: "event-same-time",
        occurredAtMinute: 100,
        description: "Событие с тем же временем.",
    }));
    addLifeEvent(makeEvent({
        id: "event-retracted",
        occurredAtMinute: 125,
        description: "Событие, которое будет отозвано.",
    }));
    assert(
        retractLifeEvent("event-retracted", "Сведения оказались недостоверными.", 130),
        "Тестовое событие должно отзываться.",
    );

    addLifeStory(makeStory({
        id: "mutable-story",
        eventIds: ["event-middle", "event-late"],
    }));

    addLifeEventToStory("mutable-story", "event-early");
    assert(
        getLifeStoryById("mutable-story")?.eventIds.join(",") ===
            "event-early,event-middle,event-late",
        "Новое раннее событие должно вставляться в начало по времени.",
    );

    addLifeEventToStory("mutable-story", "event-same-time");
    assert(
        getLifeStoryById("mutable-story")?.eventIds.join(",") ===
            "event-early,event-middle,event-same-time,event-late",
        "Событие с равным временем должно вставляться после существующего события этого времени.",
    );

    assertThrows(
        () => addLifeEventToStory("mutable-story", "event-late"),
        "Повторное добавление события в историю должно отклоняться.",
    );
    assertThrows(
        () => addLifeEventToStory("mutable-story", "missing-event"),
        "Добавление неизвестного события должно отклоняться.",
    );
    assertThrows(
        () => addLifeEventToStory("mutable-story", "event-retracted"),
        "Отозванное событие нельзя добавлять в историю через прямой API хранилища.",
    );
    assert(
        !getLifeStoryById("mutable-story")?.eventIds.includes("event-retracted"),
        "После отказа отозванное событие не должно появиться в истории.",
    );
    console.log("Добавление событий и хронологическая сортировка: OK");
    console.log("Защита прямого API от отозванных событий: OK");

    assert(
        removeLifeEventFromStory("mutable-story", "event-middle"),
        "Существующее событие должно удаляться из истории.",
    );
    assert(
        !removeLifeEventFromStory("mutable-story", "event-middle"),
        "Повторное удаление события из истории должно вернуть false.",
    );
    assert(
        getLifeEventById("event-middle") !== undefined,
        "Удаление ссылки из истории не должно удалять само событие.",
    );
    addLifeStory(makeStory({
        id: "single-event-story",
        eventIds: ["event-early"],
    }));
    assertThrows(
        () => removeLifeEventFromStory("single-event-story", "event-early"),
        "Нельзя удалять последнее событие истории.",
    );
    console.log("Удаление события только из истории: OK");

    addLifeStoryParticipant("mutable-story", "character-3");
    assert(
        getLifeStoryById("mutable-story")?.participantIds.join(",") ===
            "character-1,character-2,character-3",
        "Новый участник должен добавляться в историю.",
    );
    assertThrows(
        () => addLifeStoryParticipant("mutable-story", "character-3"),
        "Повторное добавление участника должно отклоняться.",
    );

    assert(
        removeLifeStoryParticipant("mutable-story", "character-2"),
        "Существующий участник должен удаляться из истории.",
    );
    assert(
        !removeLifeStoryParticipant("mutable-story", "character-2"),
        "Повторное удаление участника должно вернуть false.",
    );
    assert(
        removeLifeStoryParticipant("mutable-story", "character-3"),
        "Второй участник должен удаляться.",
    );
    assertThrows(
        () => removeLifeStoryParticipant("mutable-story", "character-1"),
        "Нельзя удалять последнего участника истории.",
    );
    console.log("Добавление и удаление участников: OK");

    assert(
        !removeLifeEventFromStory("missing-story", "event-early"),
        "Удаление события из несуществующей истории должно вернуть false.",
    );
    assert(
        !removeLifeStoryParticipant("missing-story", "character-1"),
        "Удаление участника из несуществующей истории должно вернуть false.",
    );

    assertThrows(
        () => addLifeEventToStory("missing-story", "event-early"),
        "Добавление события в несуществующую историю должно отклоняться.",
    );

    resetLifeStoryStore();
    resetLifeEventStore();

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА ЖИЗНЕННЫХ ИСТОРИЙ ===");
runTests();
