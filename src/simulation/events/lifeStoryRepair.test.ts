import type { LifeEventInput } from "./lifeEvent";
import { addLifeEvent, retractLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import { formatLifeStoryRepairReport, repairLifeStories } from "./lifeStoryRepair";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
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

function reset(): void {
    resetLifeEventStore();
    resetLifeStoryStore();
}

function runTests(): void {
    reset();

    addLifeEvent(makeEvent("work-alice", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("meeting", "met_person", 20, ["alice", "bob"]));
    addLifeStory({
        id: "manual-work",
        title: "Ручная история",
        description: "Создана вручную.",
        participantIds: ["alice"],
        eventIds: ["work-alice"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-meeting",
        title: "Сюжетная история",
        description: "Создана сценарием.",
        participantIds: ["alice", "bob"],
        eventIds: ["meeting"],
        origin: "script",
    });

    const success = repairLifeStories();
    assert(
        success.before.quality.issues.filter(
            (issue) => issue.code === "unrepresented_event",
        ).length === 2,
        "До ремонта оба события должны считаться непредставленными в автоматических историях.",
    );
    assert(
        success.status === "applied" &&
            success.eventsProcessed === 2 &&
            success.after.completeness.issues.length === 0,
        "Ремонт должен дополнить индивидуальную и общую автоматические истории.",
    );
    assert(
        !success.after.quality.issues.some(
            (issue) => issue.code === "unrepresented_event",
        ),
        "После ремонта не должно оставаться событий без автоматических историй.",
    );
    const repairedStories = getAllLifeStories();
    assert(
        repairedStories.some((story) =>
            story.id === "auto:work:alice" &&
            story.origin === "automatic" &&
            story.participantIds.join(",") === "alice" &&
            story.eventIds.includes("work-alice"),
        ),
        "Индивидуальное событие должно попасть в автоматическую рабочую историю участника.",
    );
    assert(
        repairedStories.some((story) =>
            story.id === "auto:relationships:alice|bob" &&
            story.origin === "automatic" &&
            story.participantIds.join(",") === "alice,bob" &&
            story.eventIds.includes("meeting"),
        ),
        "Событие знакомства должно попасть в общую автоматическую историю обоих участников.",
    );
    assert(
        success.before.completeness.issues.length === 2 &&
            success.after.completeness.coveragePercent === 100,
        "В отчёте должны сохраняться диагностика до и после ремонта.",
    );
    assert(
        success.report.eventsProcessed === 2 &&
            success.report.storiesCreated === 2 &&
            success.report.storiesUpdated === 0 &&
            success.report.storiesMerged === 0,
        "Сводка должна правильно считать обработанные события и созданные истории.",
    );
    assert(
        success.report.completenessIssuesBefore === 2 &&
            success.report.completenessIssuesAfter === 0 &&
            success.report.completenessIssuesResolved === 2 &&
            success.report.coverageBefore === 0 &&
            success.report.coverageAfter === 100,
        "Сводка должна показывать устранённые замечания и изменение полноты.",
    );
    const formattedReport = formatLifeStoryRepairReport(success);
    assert(
        formattedReport.includes("Создано историй: 2") &&
            formattedReport.includes("Устранено замечаний полноты: 2") &&
            formattedReport.includes("0.00% → 100.00%"),
        "Текстовый отчёт должен содержать основные результаты ремонта.",
    );
    assert(
        success.report.qualityIssuesRemaining === success.after.quality.issues.length,
        "Отчёт должен показывать оставшиеся замечания качества.",
    );
    assert(
        repairedStories.some((story) =>
            story.id === "manual-work" &&
            story.origin === "manual" &&
            story.eventIds.join(",") === "work-alice",
        ) &&
            repairedStories.some((story) =>
                story.id === "script-meeting" &&
                story.origin === "script" &&
                story.eventIds.join(",") === "meeting",
            ),
        "Ручная и сюжетная истории должны сохраниться без изменений.",
    );
    console.log("Исправление непредставленных индивидуальных и общих событий: OK");
    console.log("Повторная диагностика качества и полноты: OK");
    console.log("Сохранение ручных и сюжетных историй: OK");

    const noChanges = repairLifeStories();
    assert(
        noChanges.status === "no_changes" &&
            noChanges.eventsProcessed === 0 &&
            noChanges.before.completeness.issues.length === 0 &&
            noChanges.report.storiesCreated === 0 &&
            noChanges.report.completenessIssuesResolved === 0,
        "Повторный ремонт полностью исправленного архива не должен менять данные или считать несуществующие исправления.",
    );
    console.log("Повторный запуск без лишних изменений: OK");

    reset();
    addLifeStory({
        id: "broken-story",
        title: "Повреждённая история",
        description: "Ссылка на отсутствующее событие.",
        participantIds: ["alice"],
        eventIds: ["missing-event"],
        origin: "automatic",
    });
    const blockedBefore = JSON.stringify(getAllLifeStories());
    const blocked = repairLifeStories();
    assert(
        blocked.status === "blocked" &&
            !blocked.before.integrity.isValid &&
            JSON.stringify(getAllLifeStories()) === blockedBefore,
        "При ошибках целостности ремонт должен блокироваться без изменений.",
    );
    console.log("Блокировка при ошибках целостности: OK");

    reset();
    addLifeEvent(makeEvent("work-alice", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("work-bob", "got_job", 20, ["bob"]));
    addLifeStory({
        id: "auto:work:bob",
        title: "Занятая история",
        description: "Имитирует конфликт с историей другого происхождения.",
        participantIds: ["bob"],
        eventIds: ["work-bob"],
        origin: "script",
    });

    const rollbackStoriesBefore = JSON.stringify(getAllLifeStories());
    const rollbackRedirectsBefore = JSON.stringify([
        ...getAllLifeStoryIdRedirects().entries(),
    ]);
    const rolledBack = repairLifeStories();

    assert(
        rolledBack.status === "rolled_back" &&
            Boolean(rolledBack.errorMessage),
        "Ошибка builder должна возвращать статус rolled_back.",
    );
    assert(
        JSON.stringify(getAllLifeStories()) === rollbackStoriesBefore &&
            JSON.stringify([...getAllLifeStoryIdRedirects().entries()]) ===
                rollbackRedirectsBefore,
        "Частично созданные истории должны полностью откатиться.",
    );
    assert(
        rolledBack.after.completeness.coveredAssignments ===
            rolledBack.before.completeness.coveredAssignments,
        "После отката диагностика должна совпадать с исходным покрытием.",
    );
    console.log("Полный откат при частичной ошибке ремонта: OK");

    reset();
    addLifeEvent(makeEvent("active-work", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("retracted-work", "got_job", 20, ["alice"]));
    addLifeEvent(makeEvent("retracted-only", "got_job", 30, ["bob"]));
    retractLifeEvent("retracted-work", "Сведения о событии ошибочны.", 40);
    retractLifeEvent("retracted-only", "Сведения о событии ошибочны.", 40);

    addLifeStory({
        id: "automatic-mixed",
        title: "Автоматическая история",
        description: "Содержит активное и отозванное события.",
        participantIds: ["alice"],
        eventIds: ["active-work", "retracted-work"],
        origin: "automatic",
    });
    addLifeStory({
        id: "automatic-retracted-only",
        title: "История только с отозванным событием",
        description: "После очистки станет пустой.",
        participantIds: ["bob"],
        eventIds: ["retracted-only"],
        origin: "automatic",
    });
    addLifeStory({
        id: "manual-retracted",
        title: "Ручная история",
        description: "Ручные записи не переписываются автоматически.",
        participantIds: ["alice"],
        eventIds: ["retracted-work"],
        origin: "manual",
    });

    const cleanup = repairLifeStories();
    const cleanedStories = getAllLifeStories();
    assert(
        cleanup.status === "applied" &&
            cleanup.report.retractedReferencesRemoved === 2 &&
            cleanup.report.automaticStoriesRemoved === 1,
        "Ремонт должен удалить две автоматические ссылки и пустую автоматическую историю.",
    );
    assert(
        cleanedStories.some((story) =>
            story.id === "automatic-mixed" &&
            story.eventIds.join(",") === "active-work" &&
            story.participantIds.join(",") === "alice",
        ),
        "При очистке смешанной истории должны сохраниться активное событие и участники.",
    );
    assert(
        !cleanedStories.some((story) => story.id === "automatic-retracted-only"),
        "Автоматическая история, состоящая только из отозванного события, должна удаляться.",
    );
    assert(
        cleanedStories.some((story) =>
            story.id === "manual-retracted" &&
            story.eventIds.join(",") === "retracted-work",
        ) &&
            cleanup.after.integrity.issues.some((issue) =>
                issue.code === "retracted_event_in_story" &&
                issue.storyId === "manual-retracted",
            ),
        "Ручная история должна остаться нетронутой, а диагностика — сохранить предупреждение.",
    );
    assert(
        cleanup.after.integrity.isValid,
        "Оставшееся предупреждение в ручной истории не должно превращаться в ошибку целостности.",
    );
    console.log("Очистка отозванных событий в автоматических историях: OK");
    console.log("Сохранение активных событий и участников: OK");
    console.log("Сохранение ручных историй с диагностическим предупреждением: OK");

    reset();
    const empty = repairLifeStories();
    assert(
        empty.status === "no_changes" &&
            empty.after.completeness.checkedArchiveEvents === 0,
        "Пустой архив не требует ремонта.",
    );
    console.log("Пустой архив: OK");

    reset();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
