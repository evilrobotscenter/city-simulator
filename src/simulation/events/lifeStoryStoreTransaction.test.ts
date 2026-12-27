import type { LifeStoryInput } from "./lifeStory";
import {
    addLifeStory,
    addLifeStoryParticipant,
    getAllLifeStories,
    getAllLifeStoryIdRedirects,
    getLifeStoryById,
    removeLifeStory,
    registerLifeStoryIdRedirect,
    resetLifeStoryStore,
    withLifeStoryStoreTransaction,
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

function runTests(): void {
    resetLifeStoryStore();

    addLifeStory(makeStory("base-manual", "manual"));
    addLifeStory(makeStory("base-automatic"));
    const before = snapshotState();

    assertThrows(() => {
        withLifeStoryStoreTransaction(() => {
            addLifeStoryParticipant("base-automatic", "bob");
            addLifeStory(makeStory("temporary"));
            addLifeStory(makeStory("redirect-target"));
            addLifeStory(makeStory("redirect-source"));
            removeLifeStory("redirect-source");
            registerLifeStoryIdRedirect("redirect-source", "redirect-target");
            throw new Error("Искусственная ошибка для проверки отката.");
        });
    }, "Исключение из транзакции должно передаваться вызывающему коду.");

    assert(
        snapshotState() === before,
        "После ошибки должны восстановиться истории, участники, перенаправления и порядок записей.",
    );
    assert(
        getLifeStoryById("base-automatic")?.participantIds.join(",") === "alice",
        "Изменения существующей истории также должны откатываться.",
    );
    assert(
        getLifeStoryById("temporary") === undefined &&
            getLifeStoryById("redirect-source") === undefined,
        "Созданные внутри неудачной транзакции истории должны исчезнуть.",
    );
    console.log("Полный откат историй и перенаправлений: OK");

    const result = withLifeStoryStoreTransaction(() => {
        addLifeStoryParticipant("base-automatic", "carol");
        addLifeStory(makeStory("committed"));
        return "committed";
    });

    assert(
        result === "committed" &&
            getLifeStoryById("base-automatic")?.participantIds.join(",") === "alice,carol" &&
            getLifeStoryById("committed") !== undefined,
        "Успешная транзакция должна сохранить изменения и вернуть результат.",
    );
    console.log("Сохранение успешной транзакции: OK");

    resetLifeStoryStore();
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
