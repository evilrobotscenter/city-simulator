import type { LifeEventInput } from "./lifeEvent";
import { addLifeEvent, retractLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import { previewLifeStoryRepair } from "./lifeStoryRepairPreview";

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

    addLifeEvent(makeEvent("work-alice", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("meet-alice-bob", "met_person", 20, ["alice", "bob"]));
    addLifeEvent(makeEvent("retracted-work", "got_job", 30, ["alice"]));
    retractLifeEvent("retracted-work", "Событие отозвано.", 40);

    addLifeStory({
        id: "automatic-with-retracted",
        title: "Автоматическая история",
        description: "Содержит отозванное событие.",
        participantIds: ["alice"],
        eventIds: ["retracted-work"],
        origin: "automatic",
    });

    // Эти истории не должны засчитываться как автоматическое покрытие.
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
        eventIds: ["meet-alice-bob"],
        origin: "script",
    });

    const storiesBefore = getAllLifeStories();
    const redirectsBefore = [...getAllLifeStoryIdRedirects().entries()];
    const preview = previewLifeStoryRepair();

    const unrepresentedEventIds = preview.diagnostics.quality.issues
        .filter((issue) => issue.code === "unrepresented_event")
        .map((issue) => issue.eventId);

    assert(
        unrepresentedEventIds.length === 2 &&
            unrepresentedEventIds.includes("work-alice") &&
            unrepresentedEventIds.includes("meet-alice-bob"),
        "Диагностика качества должна считать события без автоматических историй непредставленными, даже если они есть в ручной или сюжетной истории.",
    );
    assert(
        preview.missingAssignments === 2 &&
            preview.affectedEvents === 2,
        "План должен показать два недостающих включения для двух событий.",
    );
    assert(
        preview.assignments.some((item) =>
            item.eventId === "work-alice" &&
            item.type === "individual" &&
            item.category === "work" &&
            item.participantIds.join(",") === "alice",
        ),
        "Для индивидуального непредставленного события должен быть указан отдельный план для участника.",
    );
    assert(
        preview.assignments.some((item) =>
            item.eventId === "meet-alice-bob" &&
            item.type === "shared" &&
            item.category === "relationships" &&
            item.participantIds.join(",") === "alice,bob",
        ),
        "Для непредставленного события отношений должен быть указан общий план со всеми участниками.",
    );
    assert(
        preview.retractedReferences.length === 1 &&
            preview.retractedReferences[0].storyId === "automatic-with-retracted" &&
            preview.retractedReferences[0].eventId === "retracted-work",
        "План должен отдельно обнаруживать отозванные ссылки в автоматических историях.",
    );
    assert(
        preview.changesApplied === false &&
            preview.manualAndScriptStoriesWillBePreserved,
        "Предварительный просмотр должен явно сообщать, что изменений нет и ручные/сюжетные истории сохраняются.",
    );
    assert(
        JSON.stringify(getAllLifeStories()) === JSON.stringify(storiesBefore) &&
            JSON.stringify([...getAllLifeStoryIdRedirects().entries()]) ===
                JSON.stringify(redirectsBefore),
        "Предварительный просмотр не должен менять истории и перенаправления.",
    );

    resetLifeEventStore();
    resetLifeStoryStore();

    const emptyPreview = previewLifeStoryRepair();
    assert(
        emptyPreview.assignments.length === 0 &&
            emptyPreview.missingAssignments === 0 &&
            emptyPreview.affectedEvents === 0 &&
            emptyPreview.changesApplied === false,
        "Для пустого архива план должен быть пустым и не менять хранилища.",
    );

    console.log("Обнаружение событий без автоматических историй: OK");
    console.log("План индивидуального и общего восстановления: OK");
    console.log("Ручные и сюжетные истории не засчитываются как автоматическое покрытие: OK");
    console.log("Предварительный просмотр не меняет хранилища: OK");
    console.log("Пустой архив: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
