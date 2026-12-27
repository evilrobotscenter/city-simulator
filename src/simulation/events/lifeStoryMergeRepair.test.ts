import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    getLifeStoryById,
    resetLifeStoryStore,
    resolveLifeStoryId,
} from "./lifeStoryStore";
import {
    formatLifeStoryMergeRepairResult,
    repairLifeStoryMerges,
} from "./lifeStoryMergeRepair";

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
    addLifeStory({
        id: "manual-story",
        title: "Ручная история",
        description: "Не должна измениться.",
        participantIds: ["alice"],
        eventIds: ["first-story-event"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-story",
        title: "Сюжетная история",
        description: "Не должна измениться.",
        participantIds: ["dan"],
        eventIds: ["second-story-event"],
        origin: "script",
    });

    const manualBefore = JSON.stringify(
        getAllLifeStories().find((story) => story.id === "manual-story"),
    );
    const scriptBefore = JSON.stringify(
        getAllLifeStories().find((story) => story.id === "script-story"),
    );

    const result = repairLifeStoryMerges();
    const stories = getAllLifeStories();
    const merged = getLifeStoryById("automatic-one");

    assert(
        result.status === "applied" &&
            result.pairsMerged === 1 &&
            result.linkingEventsProcessed === 2,
        "Две автоматические истории должны объединиться с обработкой обоих связывающих событий.",
    );
    assert(
        merged !== undefined &&
            merged.eventIds.join(",") ===
                "first-story-event,second-story-event,link-one,link-two" &&
            merged.participantIds.join(",") === "alice,bob,carol,dan",
        "Итоговая история должна сохранить участников и все события в хронологическом порядке.",
    );
    assert(
        stories.length === 3 &&
            !stories.some((story) => story.id === "automatic-two") &&
            resolveLifeStoryId("automatic-two") === "automatic-one" &&
            getLifeStoryById("automatic-two")?.id === "automatic-one" &&
            getAllLifeStoryIdRedirects().get("automatic-two") === "automatic-one",
        "Вторая история должна быть удалена, а её старый ID — перенаправлен на основную.",
    );
    assert(
        JSON.stringify(
            stories.find((story) => story.id === "manual-story"),
        ) === manualBefore &&
            JSON.stringify(
                stories.find((story) => story.id === "script-story"),
            ) === scriptBefore,
        "Ручная и сюжетная истории должны сохраниться без изменений.",
    );
    assert(
        result.after.integrity.isValid &&
            result.after.quality.issues.every(
                (issue) => issue.code !== "unmerged_relationship_stories",
            ),
        "После объединения целостность должна быть корректной, замечания об объединении должны исчезнуть.",
    );

    const formatted = formatLifeStoryMergeRepairResult(result);
    assert(
        formatted.includes("Статус: applied") &&
            formatted.includes("Объединено пар историй: 1") &&
            formatted.includes("Обработано связывающих событий: 2"),
        "Отчёт должен отражать результат объединения.",
    );
    console.log("Объединение связанных автоматических историй: OK");
    console.log("Сохранение событий, участников и хронологии: OK");
    console.log("Перенаправление старого ID: OK");
    console.log("Сохранение ручных и сюжетных историй: OK");
    console.log("Повторная диагностика и отчёт: OK");

    const secondRun = repairLifeStoryMerges();
    assert(
        secondRun.status === "no_changes",
        "Повторный запуск не должен создавать дополнительных изменений.",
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
    const blockedRedirectsBefore = JSON.stringify([
        ...getAllLifeStoryIdRedirects().entries(),
    ]);
    const blocked = repairLifeStoryMerges();
    assert(
        blocked.status === "blocked" &&
            !blocked.after.integrity.isValid &&
            JSON.stringify(getAllLifeStories()) === blockedBefore &&
            JSON.stringify([...getAllLifeStoryIdRedirects().entries()]) ===
                blockedRedirectsBefore,
        "Ошибки целостности должны блокировать ремонт без изменения историй и перенаправлений.",
    );
    console.log("Блокировка при ошибках целостности: OK");

    reset();
    const empty = repairLifeStoryMerges();
    assert(
        empty.status === "no_changes" &&
            empty.pairsMerged === 0 &&
            empty.linkingEventsProcessed === 0,
        "Пустое хранилище не должно запускать объединение.",
    );
    console.log("Пустое хранилище: OK");

    reset();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
