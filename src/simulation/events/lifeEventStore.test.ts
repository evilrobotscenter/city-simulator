import {
    addLifeEvent,
    getAllLifeEvents,
    getLifeEventById,
    getLifeEventCount,
    getLifeEventsByParticipant,
    getLifeEventsByType,
    removeLifeEvent,
    retractLifeEvent,
    resetLifeEventStore,
} from "./lifeEventStore";
import type { LifeEventInput } from "./lifeEvent";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(message);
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
    overrides: Partial<LifeEventInput> = {},
): LifeEventInput {
    return {
        id: "event-1",
        type: "met_person",
        occurredAtMinute: 120,
        participantIds: ["character-1", "character-2"],
        source: "simulation",
        description: "Персонажи познакомились.",
        details: { context: "park" },
        ...overrides,
    };
}

function runTests(): void {
    resetLifeEventStore();

    addLifeEvent(makeEvent());
    addLifeEvent(makeEvent({
        id: "event-2",
        type: "marriage",
        occurredAtMinute: 300,
        participantIds: ["character-1", "character-3"],
        description: "Персонажи поженились.",
    }));
    addLifeEvent(makeEvent({
        id: "event-3",
        type: "got_job",
        occurredAtMinute: 60,
        participantIds: ["character-2"],
        description: "Персонаж устроился на работу.",
    }));

    assert(getLifeEventCount() === 3, "Количество событий должно быть равно трём.");
    console.log("Добавление и подсчёт событий: OK");

    const allEvents = getAllLifeEvents();
    assert(
        allEvents.map((event) => event.id).join(",") === "event-3,event-1,event-2",
        "Все события должны возвращаться в хронологическом порядке.",
    );
    console.log("Хронологический порядок: OK");

    const participantEvents = getLifeEventsByParticipant("character-1");
    assert(
        participantEvents.length === 2 &&
        participantEvents[0].id === "event-1" &&
        participantEvents[1].id === "event-2",
        "Поиск по участнику должен возвращать все его события.",
    );
    assert(
        getLifeEventsByParticipant("character-3").length === 1,
        "Событие должно находиться у каждого своего участника без дублирования записи.",
    );
    console.log("Поиск по участнику: OK");

    const marriageEvents = getLifeEventsByType("marriage");
    assert(
        marriageEvents.length === 1 && marriageEvents[0].id === "event-2",
        "Поиск по типу должен возвращать только подходящие события.",
    );
    console.log("Поиск по типу: OK");

    assert(
        getLifeEventById("event-1")?.description === "Персонажи познакомились.",
        "Поиск по ID должен возвращать событие.",
    );
    assert(
        getLifeEventById("missing") === undefined,
        "Для неизвестного ID должно возвращаться undefined.",
    );
    console.log("Поиск по ID: OK");

    assertThrows(
        () => addLifeEvent(makeEvent()),
        "Повторный ID события должен отклоняться.",
    );
    console.log("Защита от дублирующихся ID: OK");

    const copy = getLifeEventById("event-1");
    assert(copy !== undefined, "Копия события должна существовать.");
    (copy.participantIds as string[]).push("intruder");
    (copy.details as Record<string, string>).context = "changed";

    const stored = getLifeEventById("event-1");
    assert(
        stored?.participantIds.length === 2 &&
        stored.details.context === "park",
        "Изменение возвращённой копии не должно менять хранилище.",
    );
    console.log("Независимость возвращаемых копий: OK");

    assertThrows(
        () => getLifeEventsByParticipant(" "),
        "Пустой ID участника должен отклоняться.",
    );
    assertThrows(
        () => getLifeEventById(" "),
        "Пустой ID события должен отклоняться.",
    );
    console.log("Валидация поисковых параметров: OK");

    assertThrows(
        () => removeLifeEvent("event-1"),
        "Физическое удаление исторического события должно быть запрещено.",
    );
    assert(
        retractLifeEvent("event-1", "Запись была создана ошибочно.", 400),
        "Существующее событие должно отзываться.",
    );
    assert(
        !retractLifeEvent("event-1", "Повторный отзыв.", 401),
        "Повторный отзыв не должен менять уже отозванное событие.",
    );
    const retracted = getLifeEventById("event-1");
    assert(
        getLifeEventCount() === 3 &&
        retracted?.status === "retracted" &&
        retracted.retraction?.reason === "Запись была создана ошибочно." &&
        getLifeEventsByParticipant("character-1").some((event) => event.id === "event-1"),
        "Отозванное событие должно оставаться в архиве и связанных выборках.",
    );
    assertThrows(
        () => retractLifeEvent("event-2", " ", 400),
        "Причина отзыва не может быть пустой.",
    );
    assertThrows(
        () => retractLifeEvent("event-2", "Ошибка времени.", 299),
        "Нельзя отозвать событие временем раньше его возникновения.",
    );
    console.log("Защита архива и отзыв события без потери истории: OK");

    resetLifeEventStore();
    assert(getLifeEventCount() === 0, "Сброс должен очистить хранилище.");
    console.log("Сброс хранилища: OK");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

console.log("=== ТЕСТЫ ХРАНИЛИЩА ЖИЗНЕННЫХ СОБЫТИЙ ===");
runTests();
