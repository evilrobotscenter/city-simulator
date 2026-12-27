import type { LifeEventInput } from "./lifeEvent";
import { addLifeEvent, resetLifeEventStore } from "./lifeEventStore";
import { addLifeStory, getAllLifeStories, resetLifeStoryStore } from "./lifeStoryStore";
import {
    formatLifeStoryCategoryRepairPreview,
    previewLifeStoryCategoryRepair,
} from "./lifeStoryCategoryRepairPreview";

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

    addLifeStory({
        id: "mixed-story",
        title: "Смешанная история",
        description: "История для проверки предварительного просмотра.",
        participantIds: ["alice", "bob"],
        eventIds: ["job", "illness", "meeting"],
        origin: "automatic",
    });
    addLifeStory({
        id: "manual-story",
        title: "Ручная история",
        description: "Не должна изменяться.",
        participantIds: ["alice"],
        eventIds: ["job"],
        origin: "manual",
    });
    addLifeStory({
        id: "script-story",
        title: "Сюжетная история",
        description: "Не должна изменяться.",
        participantIds: ["alice", "bob"],
        eventIds: ["meeting"],
        origin: "script",
    });

    const storiesBefore = JSON.stringify(getAllLifeStories());
    const preview = previewLifeStoryCategoryRepair();

    assert(
        preview.status === "ready" &&
            preview.affectedStories === 1 &&
            preview.affectedEvents === 3,
        "Предпросмотр должен обнаружить одну смешанную историю и три события.",
    );
    assert(
        preview.mixedStories[0].groups.length === 3,
        "События должны быть разделены на категории работы, здоровья и отношений.",
    );
    assert(
        preview.mixedStories[0].groups.some((group) =>
            group.category === "relationships" && group.grouping === "shared",
        ) &&
            preview.mixedStories[0].groups.some((group) =>
                group.category === "work" && group.grouping === "individual",
            ),
        "План должен учитывать тип группировки событий.",
    );
    assert(
        preview.changesApplied === false &&
            JSON.stringify(getAllLifeStories()) === storiesBefore,
        "Предварительный просмотр не должен менять истории.",
    );
    assert(
        preview.manualAndScriptStoriesWillBePreserved,
        "План должен явно гарантировать сохранение ручных и сюжетных историй.",
    );

    const formatted = formatLifeStoryCategoryRepairPreview(preview);
    assert(
        formatted.includes("Смешанная история") &&
            formatted.includes("События: job") &&
            formatted.includes("Изменения не применялись."),
        "Текстовый отчёт должен описывать план и отсутствие изменений.",
    );
    console.log("Планирование разделения смешанной истории: OK");
    console.log("Определение типов группировки: OK");
    console.log("Предварительный просмотр без изменений: OK");

    reset();
    addLifeEvent(makeEvent("job", "got_job", 10, ["alice"]));
    addLifeStory({
        id: "clean-story",
        title: "Чистая история",
        description: "Одна категория.",
        participantIds: ["alice"],
        eventIds: ["job"],
        origin: "automatic",
    });
    const clean = previewLifeStoryCategoryRepair();
    assert(
        clean.status === "no_changes" &&
            clean.affectedStories === 0 &&
            clean.affectedEvents === 0,
        "Если смешанных категорий нет, план должен быть пустым.",
    );
    console.log("Отсутствие лишнего ремонта: OK");

    reset();
    addLifeStory({
        id: "broken-story",
        title: "Повреждённая история",
        description: "Ссылка на отсутствующее событие.",
        participantIds: ["alice"],
        eventIds: ["missing"],
        origin: "automatic",
    });
    const blocked = previewLifeStoryCategoryRepair();
    assert(
        blocked.status === "blocked" &&
            blocked.affectedStories === 0 &&
            blocked.changesApplied === false,
        "При ошибках целостности планирование должно блокироваться.",
    );
    console.log("Блокировка при ошибках целостности: OK");

    reset();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
