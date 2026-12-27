import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import { addLifeStory, resetLifeStoryStore } from "./lifeStoryStore";
import {
    inspectLifeStoryCompleteness,
    formatLifeStoryCompletenessReport,
} from "./lifeStoryCompleteness";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function resetStores(): void {
    resetLifeEventStore();
    resetLifeStoryStore();
}

function runTests(): void {
    resetStores();

    addLifeEvent({
        id: "job-event",
        type: "got_job",
        occurredAtMinute: 10,
        participantIds: ["alice", "bob"],
        source: "simulation",
        description: "Оба персонажа устроились на работу.",
    });
    addLifeEvent({
        id: "friendship-event",
        type: "became_friends",
        occurredAtMinute: 20,
        participantIds: ["alice", "carol"],
        source: "simulation",
        description: "Алиса и Кэрол подружились.",
    });

    addLifeStory({
        id: "alice-work",
        title: "Работа Алисы",
        description: "Профессиональная история.",
        participantIds: ["alice"],
        eventIds: ["job-event"],
        origin: "automatic",
    });
    addLifeStory({
        id: "bob-work",
        title: "Работа Боба",
        description: "Профессиональная история.",
        participantIds: ["bob"],
        eventIds: ["job-event"],
        origin: "automatic",
    });
    addLifeStory({
        id: "friendship",
        title: "Дружба",
        description: "Общая история отношений.",
        participantIds: ["alice", "carol"],
        eventIds: ["friendship-event"],
        origin: "automatic",
    });

    const completeReport = inspectLifeStoryCompleteness();
    assert(completeReport.expectedAssignments === 3, "Должны учитываться два индивидуальных включения и одно общее.");
    assert(completeReport.coveredAssignments === 3, "Все три ожидаемых включения должны быть найдены.");
    assert(completeReport.coveragePercent === 100, "Полное покрытие должно давать 100 процентов.");
    assert(completeReport.issues.length === 0, "Полные истории не должны создавать предупреждения.");

    resetStores();

    addLifeEvent({
        id: "incomplete-job",
        type: "got_job",
        occurredAtMinute: 10,
        participantIds: ["alice", "bob"],
        source: "simulation",
        description: "Событие двух участников.",
    });
    addLifeStory({
        id: "alice-only",
        title: "Работа Алисы",
        description: "История только одного участника.",
        participantIds: ["alice"],
        eventIds: ["incomplete-job"],
        origin: "automatic",
    });

    const individualReport = inspectLifeStoryCompleteness();
    assert(individualReport.expectedAssignments === 2, "Для индивидуального события требуется отдельное включение для каждого участника.");
    assert(individualReport.coveredAssignments === 1, "Должно учитываться только включение Алисы.");
    assert(individualReport.incompleteEvents === 1, "Событие должно считаться неполным.");
    assert(
        individualReport.issues[0]?.code === "missing_individual_coverage" &&
        individualReport.issues[0]?.participantIds.includes("bob"),
        "Отчёт должен указать участника без индивидуальной истории.",
    );

    resetStores();

    addLifeEvent({
        id: "shared-event",
        type: "marriage",
        occurredAtMinute: 30,
        participantIds: ["alice", "bob"],
        source: "simulation",
        description: "Свадьба.",
    });
    addLifeStory({
        id: "partial-shared-story",
        title: "История Алисы",
        description: "История не содержит обоих участников.",
        participantIds: ["alice"],
        eventIds: ["shared-event"],
        origin: "automatic",
    });

    const sharedReport = inspectLifeStoryCompleteness();
    assert(sharedReport.expectedAssignments === 1, "Общее событие отношений должно считаться одним ожидаемым включением.");
    assert(sharedReport.coveredAssignments === 0, "Частичная история не должна засчитываться как общая.");
    assert(
        sharedReport.issues[0]?.code === "missing_shared_coverage",
        "Должно обнаруживаться отсутствие общей истории отношений.",
    );

    resetStores();

    addLifeEvent({
        id: "manual-event",
        type: "graduated",
        occurredAtMinute: 40,
        participantIds: ["alice"],
        source: "simulation",
        description: "Выпуск.",
    });
    addLifeStory({
        id: "manual-story",
        title: "Выпуск",
        description: "Ручная история не считается автоматическим покрытием.",
        participantIds: ["alice"],
        eventIds: ["manual-event"],
        origin: "manual",
    });

    const manualReport = inspectLifeStoryCompleteness();
    assert(manualReport.coveredAssignments === 0, "Ручные истории не должны засчитываться как результат builder.");
    assert(manualReport.issues.length === 1, "Отсутствие автоматической истории должно быть обнаружено.");

    const formatted = formatLifeStoryCompletenessReport(manualReport);
    assert(formatted.includes("Полнота покрытия: 0.00%"), "Форматтер должен выводить процент покрытия.");
    assert(formatted.includes("Не хватает индивидуальной истории"), "Форматтер должен объяснять тип проблемы.");

    resetStores();

    const emptyReport = inspectLifeStoryCompleteness();
    assert(emptyReport.coveragePercent === 100, "Пустой архив не должен считаться неполным.");
    assert(emptyReport.issues.length === 0, "Пустой архив не должен создавать предупреждения.");

    console.log("Полное покрытие индивидуальных историй: OK");
    console.log("Проверка всех участников индивидуального события: OK");
    console.log("Полнота общей истории отношений: OK");
    console.log("Защита ручных историй: OK");
    console.log("Формирование отчёта о полноте: OK");
    console.log("Проверка пустого архива: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
