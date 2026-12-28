import type { LifeEventInput } from "./lifeEvent";
import { addLifeEvent, resetLifeEventStore, retractLifeEvent } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    getLifeStoryById,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import { rebuildAutomaticLifeStories } from "./lifeStoryRebuilder";
import {
    inspectLifeStoryIntegrity,
    formatLifeStoryIntegrityReport,
} from "./lifeStoryIntegrity";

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

function runTests(): void {
    resetLifeEventStore();
    resetLifeStoryStore();

    // Добавляем намеренно не по времени: архив должен вернуть хронологию.
    addLifeEvent(makeEvent("link-bc", "reconciliation", 30, ["bob", "carol"]));
    addLifeEvent(makeEvent("job-alice", "got_job", 5, ["alice"]));
    addLifeEvent(makeEvent("meet-ac", "met_person", 20, ["alice", "carol"]));
    addLifeEvent(makeEvent("meet-ab", "met_person", 10, ["alice", "bob"]));

    addLifeStory({
        id: "manual-alice",
        title: "Ручная биография Алисы",
        description: "История, созданная вручную.",
        participantIds: ["alice"],
        eventIds: ["job-alice"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-alice-carol",
        title: "Сюжетная встреча",
        description: "История, созданная сценарием.",
        participantIds: ["alice", "carol"],
        eventIds: ["meet-ac"],
        origin: "script",
    });

    const first = rebuildAutomaticLifeStories();

    assert(
        first.mode === "incremental" &&
            first.eventsProcessed === 4 &&
            first.eventsSkipped === 0,
        "Первый проход должен обработать все четыре архивных события.",
    );
    assert(
        first.storiesCreated === 3,
        "Должны появиться личная история Алисы и две первоначальные истории знакомств.",
    );
    assert(
        first.eventsThatMergedStories === 1,
        "Связывающее событие должно объединить две автоматические истории отношений.",
    );

    const relationshipStory = getLifeStoryById(
        "auto:relationships:alice|bob",
    );
    assert(
        relationshipStory?.participantIds.join(",") === "alice,bob,carol",
        "Связанные истории должны объединиться в одну общую историю.",
    );
    assert(
        relationshipStory.eventIds.join(",") === "meet-ab,meet-ac,link-bc",
        "События объединённой истории должны идти в хронологическом порядке.",
    );

    assert(
        getLifeStoryById("manual-alice")?.origin === "manual" &&
            getLifeStoryById("manual-alice")?.eventIds.join(",") === "job-alice",
        "Ручная история не должна измениться при восстановлении.",
    );
    assert(
        getLifeStoryById("script-alice-carol")?.origin === "script" &&
            getLifeStoryById("script-alice-carol")?.eventIds.join(",") === "meet-ac",
        "Сюжетная история не должна измениться при восстановлении.",
    );

    const storyCountAfterFirstPass = getAllLifeStories().length;
    const second = rebuildAutomaticLifeStories();

    assert(
        second.eventsProcessed === 4 &&
            second.eventsSkipped === 4 &&
            second.storiesCreated === 0 &&
            second.storiesUpdated === 0 &&
            second.eventsThatMergedStories === 0,
        "Повторный проход должен пропустить все события без изменений.",
    );
    assert(
        getAllLifeStories().length === storyCountAfterFirstPass,
        "Повторное восстановление не должно создавать дубликаты историй.",
    );

    const incrementalIntegrity = inspectLifeStoryIntegrity();
    assert(
        incrementalIntegrity.isValid && incrementalIntegrity.issues.length === 0,
        `После инкрементального восстановления не должно быть проблем целостности: ${formatLifeStoryIntegrityReport(incrementalIntegrity)}`,
    );

    const replacement = rebuildAutomaticLifeStories({
        mode: "replaceGenerated",
    });

    assert(
        replacement.mode === "replaceGenerated" &&
            replacement.storiesRemoved === 2 &&
            replacement.storiesCreated === 3 &&
            replacement.eventsThatMergedStories === 1,
        "Полная перестройка должна удалить старые автоматические истории и создать их заново.",
    );
    const rebuiltThroughOldId = getLifeStoryById(
        "auto:relationships:alice|carol",
    );
    assert(
        rebuiltThroughOldId?.participantIds.join(",") === "alice,bob,carol" &&
            rebuiltThroughOldId.eventIds.join(",") === "meet-ab,meet-ac,link-bc",
        "Старый ID должен вести к заново собранной объединённой истории, а не к прежнему объекту.",
    );
    assert(
        getLifeStoryById("manual-alice")?.origin === "manual" &&
            getLifeStoryById("script-alice-carol")?.origin === "script",
        "Полная перестройка должна сохранить ручные и сюжетные истории.",
    );
    assert(
        getAllLifeStories().length === 4,
        "После перестройки должны остаться две автоматические и две пользовательские истории.",
    );

    const replacementIntegrity = inspectLifeStoryIntegrity();
    assert(
        replacementIntegrity.isValid && replacementIntegrity.issues.length === 0,
        `После полной перестройки не должно быть проблем целостности: ${formatLifeStoryIntegrityReport(replacementIntegrity)}`,
    );
    assert(
        getLifeStoryById("manual-alice")?.eventIds.join(",") === "job-alice" &&
            getLifeStoryById("script-alice-carol")?.eventIds.join(",") === "meet-ac",
        "Диагностика после перестройки должна подтвердить сохранность ручной и сюжетной истории.",
    );

    resetLifeEventStore();
    resetLifeStoryStore();

    // Отозванное событие исключается из автоматических историй,
    // но ручные и сюжетные истории сохраняют исходные ссылки.
    addLifeEvent(makeEvent("retracted-job", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("active-job", "got_job", 20, ["alice"]));
    addLifeStory({
        id: "manual-retracted-event",
        title: "Ручная история с отозванным событием",
        description: "Ссылка сохраняется для истории и диагностики.",
        participantIds: ["alice"],
        eventIds: ["retracted-job"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-retracted-event",
        title: "Сюжетная история с отозванным событием",
        description: "Сценарная запись не переписывается автоматически.",
        participantIds: ["alice"],
        eventIds: ["retracted-job"],
        origin: "script",
    });

    assert(
        retractLifeEvent("retracted-job", "Событие признано ошибочным.", 30),
        "Событие должно успешно отзываться.",
    );

    const retractionRebuild = rebuildAutomaticLifeStories({
        mode: "replaceGenerated",
    });
    const automaticWorkStory = getLifeStoryById("auto:work:alice");

    assert(
        retractionRebuild.eventsProcessed === 1 &&
            retractionRebuild.eventsSkipped === 1,
        "Перестройка должна обработать активное событие и пропустить отозванное.",
    );
    assert(
        automaticWorkStory?.eventIds.join(",") === "active-job",
        "Автоматическая история не должна содержать отозванное событие.",
    );
    assert(
        getLifeStoryById("manual-retracted-event")?.eventIds.join(",") === "retracted-job" &&
            getLifeStoryById("script-retracted-event")?.eventIds.join(",") === "retracted-job",
        "Ручная и сюжетная истории должны сохранить исходные ссылки без изменений.",
    );

    const retractionIntegrity = inspectLifeStoryIntegrity();
    const retractedWarnings = retractionIntegrity.issues.filter(
        (issue) => issue.code === "retracted_event_in_story",
    );
    assert(
        retractedWarnings.length === 2 &&
            retractedWarnings.every((issue) =>
                issue.storyId === "manual-retracted-event" ||
                issue.storyId === "script-retracted-event"
            ),
        "Диагностика должна предупредить об отозванном событии в ручной и сюжетной историях.",
    );
    assert(
        retractionIntegrity.isValid,
        "Ссылки на отозванные события должны быть предупреждениями, а не ошибками целостности.",
    );
    console.log("Исключение отозванных событий и сохранность ручных/сюжетных историй: OK");

    resetLifeEventStore();
    resetLifeStoryStore();

    addLifeEvent(makeEvent("collision-job", "got_job", 10, ["alice"]));
    addLifeStory({
        id: "auto:work:alice",
        title: "Ручная история с конфликтующим ID",
        description: "Проверка отката.",
        participantIds: ["alice"],
        eventIds: ["collision-job"],
        origin: "manual",
    });

    let replacementFailed = false;
    try {
        rebuildAutomaticLifeStories({ mode: "replaceGenerated" });
    } catch {
        replacementFailed = true;
    }

    assert(replacementFailed, "Конфликт ID должен прерывать полную перестройку.");
    assert(
        getLifeStoryById("auto:work:alice")?.origin === "manual" &&
            getAllLifeStories().length === 1,
        "При ошибке перестройки исходное хранилище должно быть восстановлено.",
    );

    resetLifeEventStore();
    resetLifeStoryStore();

    console.log("Хронологическое восстановление из архива: OK");
    console.log("Объединение связанных историй при восстановлении: OK");
    console.log("Защита ручных и сюжетных историй: OK");
    console.log("Идемпотентность повторного восстановления: OK");
    console.log("Полная перестройка только автоматических историй: OK");
    console.log("Очистка перенаправлений удалённых историй: OK");
    console.log("Откат при ошибке перестройки: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
