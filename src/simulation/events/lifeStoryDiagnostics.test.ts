import { addLifeEvent, getLifeEventCount, resetLifeEventStore } from "./lifeEventStore";
import { addLifeStory, getLifeStoryCount, resetLifeStoryStore } from "./lifeStoryStore";
import { inspectLifeStoryDiagnostics, formatLifeStoryDiagnosticsReport } from "./lifeStoryDiagnostics";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
}

function resetStores(): void {
    resetLifeEventStore();
    resetLifeStoryStore();
}

function runTests(): void {
    resetStores();

    const empty = inspectLifeStoryDiagnostics();
    assert(empty.integrity.isValid, "Пустое хранилище должно быть целостным.");
    assert(empty.quality.issues.length === 0, "В пустом архиве не должно быть проблем качества.");
    assert(empty.completeness.coveragePercent === 100, "Пустой архив должен иметь 100% покрытия.");
    assert(empty.summary.totalIssues === 0, "Сводка пустого отчёта должна быть нулевой.");
    assert(!empty.summary.hasWarnings, "Пустой отчёт не должен содержать предупреждений.");

    const emptyText = formatLifeStoryDiagnosticsReport(empty);
    assert(emptyText.includes("ЕДИНАЯ ДИАГНОСТИКА ЖИЗНЕННЫХ ИСТОРИЙ"), "Должен присутствовать общий заголовок.");
    assert(emptyText.includes("=== ПРОВЕРКА ЖИЗНЕННЫХ ИСТОРИЙ ==="), "Должен включаться отчёт целостности.");
    assert(emptyText.includes("=== АНАЛИЗ КАЧЕСТВА ЖИЗНЕННЫХ ИСТОРИЙ ==="), "Должен включаться отчёт качества.");
    assert(emptyText.includes("=== ПРОВЕРКА ПОЛНОТЫ ЖИЗНЕННЫХ ИСТОРИЙ ==="), "Должен включаться отчёт полноты.");

    addLifeEvent({
        id: "job-event",
        type: "got_job",
        occurredAtMinute: 10,
        participantIds: ["alice", "bob"],
        source: "simulation",
        description: "Устройство на работу.",
    });
    addLifeEvent({
        id: "health-event",
        type: "illness_started",
        occurredAtMinute: 20,
        participantIds: ["alice"],
        source: "simulation",
        description: "Начало болезни.",
    });
    addLifeStory({
        id: "mixed-story",
        title: "Смешанная история",
        description: "Намеренно объединяет разные темы.",
        participantIds: ["alice", "bob"],
        eventIds: ["job-event", "health-event"],
        origin: "automatic",
    });

    const eventsBefore = getLifeEventCount();
    const storiesBefore = getLifeStoryCount();
    const report = inspectLifeStoryDiagnostics();

    assert(report.integrity.checkedStories === 1, "Должен агрегироваться результат проверки целостности.");
    assert(report.quality.issues.some((issue) => issue.code === "mixed_categories"), "Должна агрегироваться проблема качества.");
    assert(report.completeness.issues.some((issue) => issue.code === "missing_individual_coverage"), "Должна агрегироваться проблема полноты.");
    assert(report.summary.integrityErrors === 0, "Предупреждения других анализаторов не должны считаться ошибками целостности.");
    assert(report.summary.qualityWarnings === report.quality.issues.length, "Сводка должна считать замечания качества.");
    assert(report.summary.completenessWarnings === report.completeness.issues.length, "Сводка должна считать замечания полноты.");
    assert(report.summary.totalIssues === report.summary.integrityErrors + report.summary.integrityWarnings + report.summary.qualityWarnings + report.summary.completenessWarnings, "Общее число замечаний должно быть суммой отдельных групп.");

    const formatted = formatLifeStoryDiagnosticsReport(report);
    assert(formatted.includes("Ошибки целостности: 0"), "Форматтер должен показывать ошибки целостности отдельно.");
    assert(formatted.includes("Предупреждения качества:"), "Форматтер должен показывать предупреждения качества.");
    assert(formatted.includes("Предупреждения полноты:"), "Форматтер должен показывать предупреждения полноты.");

    const repeated = inspectLifeStoryDiagnostics();
    assert(getLifeEventCount() === eventsBefore, "Диагностика не должна менять количество событий.");
    assert(getLifeStoryCount() === storiesBefore, "Диагностика не должна менять количество историй.");
    assert(repeated.summary.totalIssues === report.summary.totalIssues, "Повторный запуск должен давать тот же результат.");
    assert(formatLifeStoryDiagnosticsReport(repeated) === formatted, "Повторный отчёт должен быть идентичным.");

    resetStores();
    console.log("Проверка пустых хранилищ: OK");
    console.log("Агрегация трёх диагностических отчётов: OK");
    console.log("Разделение ошибок и предупреждений: OK");
    console.log("Формирование единого текстового отчёта: OK");
    console.log("Проверка неизменности хранилищ: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
