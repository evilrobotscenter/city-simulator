import type { LifeEventInput } from "./lifeEvent";
import { addLifeEvent, getAllLifeEvents, resetLifeEventStore } from "./lifeEventStore";
import {
    addLifeStory,
    getAllLifeStories,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import {
    formatLifeStoryCategoryRepairResult,
    repairLifeStoryCategories,
} from "./lifeStoryCategoryRepair";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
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
    addLifeEvent(makeEvent("job", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("illness", "illness_started", 20, ["alice"]));
    addLifeEvent(makeEvent("meeting", "met_person", 30, ["alice", "bob"]));
    addLifeEvent(makeEvent("milestone", "personal_milestone", 40, ["charlie"]));

    addLifeStory({
        id: "mixed-story",
        title: "Смешанная история",
        description: "События разных категорий.",
        participantIds: ["alice", "bob"],
        eventIds: ["job", "illness", "meeting"],
        origin: "automatic",
    });
    addLifeStory({
        id: "manual-story",
        title: "Ручная история",
        description: "Должна остаться без изменений.",
        participantIds: ["alice"],
        eventIds: ["job"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-story",
        title: "Сюжетная история",
        description: "Должна остаться без изменений.",
        participantIds: ["alice", "bob"],
        eventIds: ["meeting"],
        origin: "script",
    });
    addLifeStory({
        id: "auto:personal:charlie",
        title: "Личные достижения",
        description: "Независимая корректная автоматическая история.",
        participantIds: ["charlie"],
        eventIds: ["milestone"],
        origin: "automatic",
    });

    const manualBefore = JSON.stringify(
        getAllLifeStories().find((story) => story.id === "manual-story"),
    );
    const scriptBefore = JSON.stringify(
        getAllLifeStories().find((story) => story.id === "script-story"),
    );
    const unrelatedBefore = JSON.stringify(
        getAllLifeStories().find((story) => story.id === "auto:personal:charlie"),
    );

    const result = repairLifeStoryCategories();
    const stories = getAllLifeStories();

    assert(
        result.status === "applied" &&
            result.storiesRemoved === 1 &&
            result.eventsProcessed === 3,
        "Ремонт должен удалить одну смешанную историю и повторно обработать три события.",
    );
    assert(
        result.after.integrity.isValid &&
            result.after.quality.issues.every(
                (issue) => issue.code !== "mixed_categories",
            ),
        "После ремонта целостность должна быть корректной, смешанных категорий быть не должно.",
    );
    assert(
        stories.some((story) =>
            story.id === "auto:work:alice" &&
            story.eventIds.includes("job") &&
            story.eventIds.length === 1,
        ) &&
            stories.some((story) =>
                story.id === "auto:health:alice" &&
                story.eventIds.includes("illness") &&
                story.eventIds.length === 1,
            ) &&
            stories.some((story) =>
                story.id === "auto:relationships:alice|bob" &&
                story.eventIds.includes("meeting") &&
                story.eventIds.length === 1,
            ),
        "Builder должен распределить события по отдельным тематическим историям.",
    );
    assert(
        JSON.stringify(stories.find((story) => story.id === "manual-story")) === manualBefore &&
            JSON.stringify(stories.find((story) => story.id === "script-story")) === scriptBefore &&
            JSON.stringify(stories.find((story) => story.id === "auto:personal:charlie")) === unrelatedBefore,
        "Ручная, сюжетная и посторонняя корректная автоматическая истории должны сохраниться.",
    );
    assert(
        !stories.some((story) => story.id === "mixed-story"),
        "Старая смешанная история должна быть удалена.",
    );
    const formatted = formatLifeStoryCategoryRepairResult(result);
    assert(
        formatted.includes("Статус: applied") &&
            formatted.includes("Смешанных категорий после исправления: 0"),
        "Отчёт должен показывать успешный результат.",
    );
    console.log("Разделение смешанной истории: OK");
    console.log("Сохранение ручных, сюжетных и посторонних историй: OK");
    console.log("Диагностика результата и отчёт: OK");

    const secondRun = repairLifeStoryCategories();
    assert(
        secondRun.status === "no_changes",
        "Повторный запуск после успешного ремонта не должен менять данные.",
    );
    console.log("Повторный запуск без лишних изменений: OK");

    reset();
    addLifeEvent(makeEvent("job", "got_job", 10, ["alice"]));
    addLifeEvent(makeEvent("illness", "illness_started", 20, ["alice"]));
    addLifeStory({
        id: "mixed-story",
        title: "Смешанная история",
        description: "Проверка отката.",
        participantIds: ["alice"],
        eventIds: ["job", "illness"],
        origin: "automatic",
    });
    addLifeStory({
        id: "auto:work:alice",
        title: "Конфликтующая ручная история",
        description: "Занимает ID, который нужен builder.",
        participantIds: ["alice"],
        eventIds: ["job"],
        origin: "manual",
    });

    const snapshotBeforeRollback = JSON.stringify(getAllLifeStories());
    const rollback = repairLifeStoryCategories();
    assert(
        rollback.status === "rolled_back" &&
            JSON.stringify(getAllLifeStories()) === snapshotBeforeRollback,
        "При конфликте ID все изменения должны быть отменены.",
    );
    console.log("Полный откат при ошибке перестройки: OK");

    reset();
    addLifeStory({
        id: "broken-story",
        title: "Повреждённая история",
        description: "Ссылка на отсутствующее событие.",
        participantIds: ["alice"],
        eventIds: ["missing"],
        origin: "automatic",
    });
    const blocked = repairLifeStoryCategories();
    assert(
        blocked.status === "blocked" &&
            getAllLifeStories().some((story) => story.id === "broken-story"),
        "При ошибках целостности ремонт должен блокироваться без изменений.",
    );
    console.log("Блокировка при ошибках целостности: OK");

    reset();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
