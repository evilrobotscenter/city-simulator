import {
    createInformationMessage,
} from "./informationMessage";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const sourceClaimIds = ["claim-1", "claim-2"];
const firstVersion = createInformationMessage({
    id: "message-1",
    authorType: "character",
    authorId: "npc-1",
    content: "В городе открывается новое кафе.",
    claimIds: sourceClaimIds,
    createdAtMinute: 100,
});

assert(firstVersion.id === "message-1", "Создание сообщения: OK");
assert(firstVersion.authorId === "npc-1", "Сохранение автора: OK");
assert(firstVersion.claimIds.length === 2, "Связь с несколькими утверждениями: OK");
sourceClaimIds.push("claim-3");
assert(
    firstVersion.claimIds.length === 2,
    "Список утверждений копируется и не зависит от исходного массива: OK",
);

const editedVersion = createInformationMessage({
    id: "message-2",
    authorType: "character",
    authorId: "npc-1",
    content: "В городе открывается новое кафе рядом с парком.",
    claimIds: ["claim-1", "claim-2"],
    createdAtMinute: 120,
}, firstVersion);

assert(
    editedVersion.previousVersionId === firstVersion.id,
    "Связь с предыдущей версией: OK",
);
assert(
    firstVersion.content === "В городе открывается новое кафе.",
    "Предыдущая версия остаётся неизменной: OK",
);
assert(
    editedVersion.content !== firstVersion.content,
    "Новая версия хранит обновлённое содержимое: OK",
);

const publicMessage = createInformationMessage({
    id: "message-public",
    authorType: "publication",
    authorId: "city-news",
    content: "Завтра в центре перекроют улицу.",
    claimIds: ["claim-traffic"],
    createdAtMinute: 200,
});
assert(
    publicMessage.authorType === "publication",
    "Поддержка публикаций и общественных источников: OK",
);

for (const [label, input] of [
    ["пустой ID", { id: " ", authorType: "character", authorId: "npc", content: "Текст", claimIds: ["claim"], createdAtMinute: 0 }],
    ["неизвестный тип автора", { id: "message", authorType: "unknown", authorId: "npc", content: "Текст", claimIds: ["claim"], createdAtMinute: 0 }],
    ["пустой автор", { id: "message", authorType: "character", authorId: " ", content: "Текст", claimIds: ["claim"], createdAtMinute: 0 }],
    ["пустое содержимое", { id: "message", authorType: "character", authorId: "npc", content: " ", claimIds: ["claim"], createdAtMinute: 0 }],
    ["пустой список утверждений", { id: "message", authorType: "character", authorId: "npc", content: "Текст", claimIds: [], createdAtMinute: 0 }],
    ["пустой ID утверждения", { id: "message", authorType: "character", authorId: "npc", content: "Текст", claimIds: [" "], createdAtMinute: 0 }],
    ["повторяющиеся утверждения", { id: "message", authorType: "character", authorId: "npc", content: "Текст", claimIds: ["claim", "claim"], createdAtMinute: 0 }],
    ["отрицательное время", { id: "message", authorType: "character", authorId: "npc", content: "Текст", claimIds: ["claim"], createdAtMinute: -1 }],
    ["дробное время", { id: "message", authorType: "character", authorId: "npc", content: "Текст", claimIds: ["claim"], createdAtMinute: 1.5 }],
] as const) {
    let thrown = false;
    try {
        createInformationMessage(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

for (const [label, authorType, authorId, createdAtMinute, id] of [
    ["изменение типа автора", "organization", "npc-1", 130, "message-3"],
    ["изменение автора", "character", "npc-2", 130, "message-3"],
    ["повтор ID версии", "character", "npc-1", 130, "message-1"],
    ["время раньше предыдущей версии", "character", "npc-1", 99, "message-3"],
] as const) {
    let thrown = false;
    try {
        createInformationMessage({
            id,
            authorType,
            authorId,
            content: "Новая версия.",
            claimIds: ["claim-1"],
            createdAtMinute,
        }, firstVersion);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация версии: ${label}: OK`);
}

console.log("Создание информационного сообщения: OK");
console.log("Сохранение автора и связанных утверждений: OK");
console.log("Копирование списка утверждений: OK");
console.log("Создание новой версии без изменения предыдущей: OK");
console.log("Поддержка общественных публикаций: OK");
console.log("Валидация полей и версий: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
