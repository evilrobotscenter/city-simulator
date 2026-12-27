import type { LifeStoryInput } from "./lifeStory";
import {
    addLifeStory,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    getLifeStoryById,
    registerLifeStoryIdRedirect,
    replaceAutomaticLifeStories,
    resetLifeStoryStore,
} from "./lifeStoryStore";

function assert(condition: unknown, message: string): asserts condition {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function assertThrows(action: () => void, message: string): void {
    let thrown = false;
    try {
        action();
    } catch {
        thrown = true;
    }
    assert(thrown, message);
}

function makeStory(
    id: string,
    origin: LifeStoryInput["origin"] = "automatic",
): LifeStoryInput {
    return {
        id,
        title: `История ${id}`,
        description: "Тестовая история.",
        participantIds: ["alice"],
        eventIds: [`event-${id}`],
        origin,
    };
}

function snapshotState(): string {
    return JSON.stringify({
        stories: getAllLifeStories(),
        redirects: [...getAllLifeStoryIdRedirects().entries()],
    });
}

function testSuccessfulReplacement(): void {
    resetLifeStoryStore();

    addLifeStory(makeStory("manual-main", "manual"));
    addLifeStory(makeStory("script-main", "script"));
    addLifeStory(makeStory("automatic-main"));
    addLifeStory(makeStory("automatic-secondary"));

    registerLifeStoryIdRedirect("manual-legacy", "manual-main");
    registerLifeStoryIdRedirect("automatic-legacy", "automatic-main");

    let callbackRanAfterCleanup = false;
    const replacement = replaceAutomaticLifeStories(() => {
        callbackRanAfterCleanup =
            getLifeStoryById("automatic-main") === undefined &&
            getLifeStoryById("automatic-secondary") === undefined &&
            getLifeStoryById("automatic-legacy") === undefined &&
            getLifeStoryById("manual-main")?.origin === "manual" &&
            getLifeStoryById("script-main")?.origin === "script" &&
            getLifeStoryById("manual-legacy")?.id === "manual-main";

        addLifeStory(makeStory("automatic-rebuilt"));
        return "rebuilt";
    });

    assert(callbackRanAfterCleanup, "Перед перестройкой должны удаляться только автоматические истории и их перенаправления.");
    assert(replacement.removedCount === 2, "Счётчик должен учитывать обе удалённые автоматические истории.");
    assert(replacement.result === "rebuilt", "Результат callback должен возвращаться вызывающему коду.");
    assert(getLifeStoryById("automatic-rebuilt") !== undefined, "Новая автоматическая история должна сохраняться.");
    assert(getLifeStoryById("manual-main")?.origin === "manual", "Ручная история должна сохраняться.");
    assert(getLifeStoryById("script-main")?.origin === "script", "Сюжетная история должна сохраняться.");
    assert(getLifeStoryById("manual-legacy")?.id === "manual-main", "Перенаправление ручной истории должно сохраняться.");
    assert(!getAllLifeStoryIdRedirects().has("automatic-legacy"), "Перенаправление удалённой автоматической истории должно очищаться.");

    console.log("Успешная перестройка и сохранение ручных/сюжетных историй: OK");
    console.log("Очистка перенаправлений удалённых автоматических историй: OK");
}

function testFailedReplacementRollback(): void {
    resetLifeStoryStore();

    addLifeStory(makeStory("manual-main", "manual"));
    addLifeStory(makeStory("automatic-main"));
    addLifeStory(makeStory("automatic-secondary"));
    registerLifeStoryIdRedirect("manual-legacy", "manual-main");
    registerLifeStoryIdRedirect("automatic-legacy", "automatic-main");

    const before = snapshotState();

    assertThrows(() => {
        replaceAutomaticLifeStories(() => {
            addLifeStory(makeStory("temporary-automatic"));
            registerLifeStoryIdRedirect("temporary-legacy", "manual-main");
            throw new Error("Искусственная ошибка перестройки.");
        });
    }, "Ошибка callback должна передаваться вызывающему коду.");

    assert(snapshotState() === before, "После ошибки должны восстановиться все истории, перенаправления и порядок записей.");
    assert(getLifeStoryById("automatic-legacy")?.id === "automatic-main", "Перенаправление автоматической истории должно восстановиться после отката.");
    assert(getLifeStoryById("manual-legacy")?.id === "manual-main", "Перенаправление ручной истории должно сохраниться после отката.");
    assert(getLifeStoryById("temporary-automatic") === undefined, "Временная история из неудачной перестройки не должна сохраниться.");
    assert(!getAllLifeStoryIdRedirects().has("temporary-legacy"), "Временное перенаправление из неудачной перестройки не должно сохраниться.");

    console.log("Полный откат неудачной перестройки: OK");
}

function runTests(): void {
    testSuccessfulReplacement();
    testFailedReplacementRollback();
    resetLifeStoryStore();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

console.log("=== ТЕСТЫ ПЕРЕСТРОЙКИ АВТОМАТИЧЕСКИХ ЖИЗНЕННЫХ ИСТОРИЙ ===");
runTests();
