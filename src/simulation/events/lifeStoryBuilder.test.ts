import {
    addLifeEvent,
    resetLifeEventStore,
} from "./lifeEventStore";
import {
    buildLifeStoriesForEvent,
} from "./lifeStoryBuilder";
import {
    getLifeStoryById,
    getLifeStoryCount,
    resetLifeStoryStore,
} from "./lifeStoryStore";
import type { LifeEventInput } from "./lifeEvent";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

function makeEvent(input: Partial<LifeEventInput> & Pick<LifeEventInput, "id" | "type" | "participantIds">): LifeEventInput {
    return {
        id: input.id,
        type: input.type,
        occurredAtMinute: input.occurredAtMinute ?? 100,
        participantIds: input.participantIds,
        source: input.source ?? "simulation",
        description: input.description ?? input.type,
        ...(input.details === undefined ? {} : { details: input.details }),
    };
}

function runTests(): void {
    resetLifeEventStore();
    resetLifeStoryStore();

    addLifeEvent(makeEvent({
        id: "met-1",
        type: "met_person",
        participantIds: ["alice", "bob"],
        occurredAtMinute: 100,
    }));
    const first = buildLifeStoriesForEvent("met-1");
    assert(first.createdStoryIds.length === 1, "Знакомство должно создать одну общую историю.");
    const relationshipStoryId = first.storyIds[0];
    assert(
        getLifeStoryById(relationshipStoryId)?.participantIds.join(",") === "alice,bob",
        "Общая история должна содержать обоих участников в стабильном порядке.",
    );

    addLifeEvent(makeEvent({
        id: "friends-1",
        type: "became_friends",
        participantIds: ["bob", "alice"],
        occurredAtMinute: 200,
    }));
    const second = buildLifeStoriesForEvent("friends-1");
    assert(
        second.updatedStoryIds.includes(relationshipStoryId),
        "Событие дружбы должно продолжить историю этой пары.",
    );
    assert(
        getLifeStoryById(relationshipStoryId)?.eventIds.join(",") === "met-1,friends-1",
        "События отношений должны храниться хронологически.",
    );

    const repeated = buildLifeStoriesForEvent("friends-1");
    assert(
        repeated.createdStoryIds.length === 0 && repeated.updatedStoryIds.length === 0,
        "Повторная обработка события не должна дублировать его.",
    );

    addLifeEvent(makeEvent({
        id: "job-1",
        type: "got_job",
        participantIds: ["alice", "bob"],
    }));
    const workResult = buildLifeStoriesForEvent("job-1");
    assert(
        workResult.storyIds.length === 2,
        "Индивидуальное событие двух участников должно попасть в две личные истории.",
    );
    assert(
        getLifeStoryById("auto:work:alice")?.participantIds.join(",") === "alice" &&
        getLifeStoryById("auto:work:bob")?.participantIds.join(",") === "bob",
        "Личные истории должны быть разделены по участникам.",
    );

    assert(
        getLifeStoryCount() === 3,
        "Должны существовать одна общая история отношений и две личные рабочие истории.",
    );

    let missingRejected = false;
    try {
        buildLifeStoriesForEvent("missing-event");
    } catch {
        missingRejected = true;
    }
    assert(missingRejected, "Неизвестное событие должно отклоняться.");

    let invalidRejected = false;
    try {
        buildLifeStoriesForEvent(" ");
    } catch {
        invalidRejected = true;
    }
    assert(invalidRejected, "Пустой ID должен отклоняться.");

    resetLifeStoryStore();
    resetLifeEventStore();
    console.log("=== ТЕСТЫ АВТОМАТИЧЕСКОГО ФОРМИРОВАНИЯ ИСТОРИЙ ===");
    console.log("Общая история отношений: OK");
    console.log("Индивидуальные истории участников: OK");
    console.log("Хронологическое добавление событий: OK");
    console.log("Защита от повторной обработки: OK");
    console.log("Валидация ID и неизвестных событий: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
