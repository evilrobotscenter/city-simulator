import type { LifeEventInput } from "./lifeEvent";
import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import { repairLifeStories } from "./lifeStoryRepair";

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
        success.status === "applied" &&
            success.eventsProcessed === 2 &&
            success.after.completeness.issues.length === 0,
        "Ремонт должен дополнить индивидуальную и общую автоматические истории.",
    );
    assert(
        success.before.completeness.issues.length === 2 &&
            success.after.completeness.coveragePercent === 100,
        "В отчёте должны сохраняться диагностика до и после ремонта.",
    );
    assert(
        getAllLifeStories().some((story) => story.id === "manual-work" && story.origin === "manual") &&
            getAllLifeStories().some((story) => story.id === "script-meeting" && story.origin === "script"),
        "Ручная и сюжетная истории должны сохраниться.",
    );
    console.log("Применение ремонта и повторная диагностика: OK");
    console.log("Сохранение ручных и сюжетных историй: OK");

    const noChanges = repairLifeStories();
    assert(
        noChanges.status === "no_changes" &&
            noChanges.eventsProcessed === 0 &&
            noChanges.before.completeness.issues.length === 0,
        "Повторный ремонт полностью исправленного архива не должен менять данные.",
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
