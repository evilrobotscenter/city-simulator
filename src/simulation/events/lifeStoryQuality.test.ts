import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import { addLifeStory, resetLifeStoryStore } from "./lifeStoryStore";
import {
    inspectLifeStoryQuality,
    formatLifeStoryQualityReport,
} from "./lifeStoryQuality";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function addEvent(
    id: string,
    type: "got_job" | "illness_started" | "financial_gain" | "graduated",
): void {
    addLifeEvent({
        id,
        type,
        occurredAtMinute: 10,
        participantIds: ["alice"],
        source: "simulation",
        description: id,
    });
}

function runTests(): void {
    resetLifeEventStore();
    resetLifeStoryStore();

    addEvent("job-event", "got_job");
    addEvent("health-event", "illness_started");
    addEvent("finance-event", "financial_gain");
    addEvent("unrepresented-event", "graduated");

    addLifeStory({
        id: "mixed-auto-story",
        title: "Смешанная история",
        description: "Намеренно содержит две категории.",
        participantIds: ["alice"],
        eventIds: ["job-event", "health-event"],
        origin: "automatic",
    });
    addLifeStory({
        id: "valid-auto-story",
        title: "Финансовая история",
        description: "Одна тематическая категория.",
        participantIds: ["alice"],
        eventIds: ["finance-event"],
        origin: "automatic",
    });
    addLifeStory({
        id: "manual-story",
        title: "Ручная история",
        description: "Ручные истории не участвуют в проверке покрытия.",
        participantIds: ["alice"],
        eventIds: ["unrepresented-event"],
        origin: "manual",
    });

    const report = inspectLifeStoryQuality();

    assert(report.checkedStories === 2, "Должны проверяться только две автоматические истории.");
    assert(report.checkedArchiveEvents === 4, "Должны проверяться все события архива.");
    assert(
        report.issues.some((issue) => issue.code === "mixed_categories" && issue.storyId === "mixed-auto-story"),
        "Должна обнаруживаться автоматическая история со смешанными категориями.",
    );
    assert(
        report.issues.some((issue) => issue.code === "unrepresented_event" && issue.eventId === "unrepresented-event"),
        "Событие, отсутствующее в автоматических историях, должно обнаруживаться даже при наличии в ручной истории.",
    );
    assert(
        !report.issues.some((issue) => issue.code === "unrepresented_event" && issue.eventId === "job-event"),
        "Событие, включённое в автоматическую историю, не должно считаться потерянным.",
    );

    const formatted = formatLifeStoryQualityReport(report);
    assert(formatted.includes("Проверено автоматических историй: 2"), "Форматированный отчёт должен показывать количество историй.");
    assert(formatted.includes("[ПРЕДУПРЕЖДЕНИЕ]"), "Форматированный отчёт должен перечислять предупреждения.");
    assert(formatted.includes("Смешаны тематические категории"), "Форматированный отчёт должен называть тип проблемы.");

    resetLifeEventStore();
    resetLifeStoryStore();

    const emptyReport = inspectLifeStoryQuality();
    assert(emptyReport.issues.length === 0, "Пустые хранилища не должны давать предупреждений.");
    assert(
        formatLifeStoryQualityReport(emptyReport).includes("подозрительных ситуаций не обнаружено"),
        "Пустой отчёт должен содержать положительный итог.",
    );

    console.log("Проверка тематических категорий: OK");
    console.log("Поиск событий без автоматических историй: OK");
    console.log("Игнорирование ручных и сюжетных историй: OK");
    console.log("Формирование текстового отчёта: OK");
    console.log("Проверка пустого архива: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
