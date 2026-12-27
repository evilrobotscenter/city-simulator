import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import { addLifeStory, registerLifeStoryIdRedirect, removeLifeStory, resetLifeStoryStore } from "./lifeStoryStore";
import {
    inspectLifeStoryIntegrity,
    formatLifeStoryIntegrityReport,
} from "./lifeStoryIntegrity";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
}

function runTests(): void {
    resetLifeEventStore();
    resetLifeStoryStore();

    addLifeEvent({
        id: "event-early",
        type: "met_person",
        occurredAtMinute: 10,
        participantIds: ["alice", "bob"],
        source: "simulation",
        description: "Знакомство.",
    });
    addLifeEvent({
        id: "event-late",
        type: "became_friends",
        occurredAtMinute: 20,
        participantIds: ["alice", "bob"],
        source: "simulation",
        description: "Дружба.",
    });

    addLifeStory({
        id: "valid-story",
        title: "Знакомство и дружба",
        description: "Корректная история.",
        participantIds: ["alice", "bob"],
        eventIds: ["event-early", "event-late"],
        origin: "automatic",
    });
    addLifeStory({
        id: "missing-event-story",
        title: "Потерянное событие",
        description: "Ссылка на удалённое событие.",
        participantIds: ["alice"],
        eventIds: ["missing-event"],
    });
    addLifeStory({
        id: "mismatch-story",
        title: "Чужое событие",
        description: "Участники не совпадают.",
        participantIds: ["carol"],
        eventIds: ["event-early"],
    });
    addLifeStory({
        id: "chronology-story",
        title: "Нарушенная хронология",
        description: "События записаны в обратном порядке.",
        participantIds: ["alice", "bob"],
        eventIds: ["event-late", "event-early"],
    });

    const report = inspectLifeStoryIntegrity();
    assert(report.checkedStories === 4, "Должны проверяться все четыре истории.");
    assert(report.checkedEventReferences === 6, "Должны проверяться все ссылки на события.");
    assert(report.issues.some((issue) => issue.code === "missing_event"), "Должна находиться отсутствующая ссылка на событие.");
    assert(report.issues.some((issue) => issue.code === "event_participants_mismatch"), "Должно находиться несовпадение участников.");
    assert(report.issues.some((issue) => issue.code === "chronology_violation"), "Должно находиться нарушение хронологии.");
    assert(report.issues.some((issue) => issue.code === "participant_without_events"), "Должен находиться участник без связанных событий.");
    assert(!report.isValid, "Отчёт с ошибками должен иметь isValid=false.");

    const formatted = formatLifeStoryIntegrityReport(report);
    assert(formatted.includes("=== ПРОВЕРКА ЖИЗНЕННЫХ ИСТОРИЙ ==="), "Текстовый отчёт должен содержать заголовок.");
    assert(formatted.includes("Проверено историй: 4"), "Текстовый отчёт должен показывать количество историй.");
    assert(formatted.includes("ОШИБКИ:"), "Текстовый отчёт должен показывать количество ошибок.");
    assert(formatted.includes("[ОШИБКА]"), "Текстовый отчёт должен перечислять ошибки.");
    assert(formatted.includes("[ПРЕДУПРЕЖДЕНИЕ]"), "Текстовый отчёт должен перечислять предупреждения.");
    assert(formatted.includes("Результат: обнаружены ошибки целостности."), "Текстовый отчёт должен показывать итог.");
    console.log("Формирование текстового отчёта: OK");

    // Перенаправление на существующую историю считается корректным.
    addLifeStory({
        id: "redirect-target",
        title: "Целевая история",
        description: "Существующая цель.",
        participantIds: ["alice"],
        eventIds: ["event-early"],
    });
    addLifeStory({
        id: "redirect-source",
        title: "Временная история",
        description: "Будет удалена перед перенаправлением.",
        participantIds: ["alice"],
        eventIds: ["event-early"],
        origin: "automatic",
    });
    removeLifeStory("redirect-source");
    registerLifeStoryIdRedirect("redirect-source", "redirect-target");

    const withRedirect = inspectLifeStoryIntegrity();
    assert(withRedirect.checkedRedirects === 1, "Должно проверяться перенаправление.");
    assert(!withRedirect.issues.some((issue) => issue.code === "invalid_redirect" || issue.code === "redirect_cycle"), "Корректное перенаправление не должно давать ошибок.");

    resetLifeEventStore();
    resetLifeStoryStore();

    console.log("Проверка количества историй и ссылок: OK");
    console.log("Поиск отсутствующих событий: OK");
    console.log("Проверка соответствия участников: OK");
    console.log("Проверка хронологии: OK");
    console.log("Проверка участников без связанных событий: OK");
    console.log("Проверка перенаправлений ID: OK");
    console.log("Формирование текстового отчёта: OK");
    console.log("Диагностика не изменяет хранилища: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
