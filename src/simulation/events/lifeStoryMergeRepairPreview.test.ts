import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import {
    formatLifeStoryMergeRepairPreview,
    previewLifeStoryMergeRepair,
} from "./lifeStoryMergeRepairPreview";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function addRelationshipEvent(
    id: string,
    participants: string[],
    minute: number,
): void {
    addLifeEvent({
        id,
        type: "met_person",
        occurredAtMinute: minute,
        participantIds: participants,
        source: "simulation",
        description: id,
    });
}

function reset(): void {
    resetLifeEventStore();
    resetLifeStoryStore();
}

function runTests(): void {
    reset();

    addRelationshipEvent("first-story-event", ["alice", "bob"], 10);
    addRelationshipEvent("second-story-event", ["carol", "dan"], 20);
    addRelationshipEvent("link-one", ["bob", "carol"], 30);
    addRelationshipEvent("link-two", ["alice", "dan"], 40);

    addLifeStory({
        id: "automatic-one",
        title: "История Алисы и Боба",
        description: "Первая автоматическая история.",
        participantIds: ["alice", "bob"],
        eventIds: ["first-story-event"],
        origin: "automatic",
    });
    addLifeStory({
        id: "automatic-two",
        title: "История Кэрол и Дэна",
        description: "Вторая автоматическая история.",
        participantIds: ["carol", "dan"],
        eventIds: ["second-story-event"],
        origin: "automatic",
    });

    const storiesBefore = JSON.stringify(getAllLifeStories());
    const redirectsBefore = JSON.stringify([...getAllLifeStoryIdRedirects().entries()]);
    const preview = previewLifeStoryMergeRepair();

    assert(
        preview.status === "ready" &&
            preview.candidatePairs.length === 1,
        "Должна быть найдена одна пара связанных автоматических историй.",
    );
    assert(
        preview.candidatePairs[0].storyIds.join(",") === "automatic-one,automatic-two",
        "План должен содержать ID обеих историй.",
    );
    assert(
        preview.candidatePairs[0].storyTitles.join(",") ===
            "История Алисы и Боба,История Кэрол и Дэна",
        "План должен содержать названия обеих историй.",
    );
    assert(
        preview.candidatePairs[0].linkingEventIds.join(",") === "link-one,link-two",
        "План должен перечислить все события, напрямую связывающие эти истории.",
    );
    assert(
        preview.affectedStories === 2 &&
            preview.affectedEvents === 2 &&
            preview.changesApplied === false,
        "Сводные данные должны отражать объём ремонта и отсутствие изменений.",
    );
    assert(
        JSON.stringify(getAllLifeStories()) === storiesBefore &&
            JSON.stringify([...getAllLifeStoryIdRedirects().entries()]) === redirectsBefore,
        "Предварительный просмотр не должен менять истории или перенаправления.",
    );

    const formatted = formatLifeStoryMergeRepairPreview(preview);
    assert(
        formatted.includes("История Алисы и Боба") &&
            formatted.includes("link-one, link-two") &&
            formatted.includes("Изменения не применялись."),
        "Форматированный отчёт должен описывать пару и связывающие события.",
    );
    console.log("Поиск пар автоматических историй: OK");
    console.log("Сбор всех прямых связывающих событий: OK");
    console.log("Предварительный просмотр без изменений: OK");

    reset();
    addRelationshipEvent("manual-link", ["alice", "bob"], 10);
    addLifeStory({
        id: "manual-one",
        title: "Ручная история",
        description: "Ручная история.",
        participantIds: ["alice"],
        eventIds: ["manual-link"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-two",
        title: "Сюжетная история",
        description: "Сюжетная история.",
        participantIds: ["bob"],
        eventIds: ["manual-link"],
        origin: "script",
    });
    assert(
        previewLifeStoryMergeRepair().status === "no_changes",
        "Ручные и сюжетные истории не должны становиться кандидатами на объединение.",
    );
    console.log("Защита ручных и сюжетных историй: OK");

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
    const blocked = previewLifeStoryMergeRepair();
    assert(
        blocked.status === "blocked" &&
            !blocked.diagnostics.integrity.isValid &&
            JSON.stringify(getAllLifeStories()) === blockedBefore,
        "Ошибки целостности должны блокировать планирование без изменений.",
    );
    console.log("Блокировка при ошибках целостности: OK");

    reset();
    const empty = previewLifeStoryMergeRepair();
    assert(
        empty.status === "no_changes" &&
            empty.candidatePairs.length === 0 &&
            empty.affectedStories === 0 &&
            empty.affectedEvents === 0,
        "Пустой архив не должен создавать кандидатов.",
    );
    console.log("Пустой архив: OK");

    reset();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
