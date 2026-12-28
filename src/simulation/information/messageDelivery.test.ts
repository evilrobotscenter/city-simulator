import {
    createMessageDelivery,
} from "./messageDelivery";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const firstDelivery = createMessageDelivery({
    id: "delivery-1",
    messageId: "message-public",
    recipientCharacterId: "npc-1",
    channel: "public_feed",
    deliveredAtMinute: 120,
}, 100);

assert(firstDelivery.messageId === "message-public", "Связь с сообщением: OK");
assert(firstDelivery.recipientCharacterId === "npc-1", "Фиксация конкретного получателя: OK");
assert(firstDelivery.channel === "public_feed", "Сохранение канала доставки: OK");

const secondDelivery = createMessageDelivery({
    id: "delivery-2",
    messageId: "message-public",
    recipientCharacterId: "npc-2",
    channel: "public_feed",
    deliveredAtMinute: 125,
}, 100);

assert(
    firstDelivery.messageId === secondDelivery.messageId &&
    firstDelivery.id !== secondDelivery.id &&
    firstDelivery.recipientCharacterId !== secondDelivery.recipientCharacterId,
    "Одна публикация создаёт отдельные доставки разным NPC: OK",
);

const repeatedDelivery = createMessageDelivery({
    id: "delivery-3",
    messageId: "message-public",
    recipientCharacterId: "npc-1",
    channel: "direct_message",
    deliveredAtMinute: 140,
}, 100);

assert(
    repeatedDelivery.id !== firstDelivery.id &&
    repeatedDelivery.recipientCharacterId === firstDelivery.recipientCharacterId,
    "Повторная доставка тому же NPC хранится отдельно: OK",
);

for (const [label, input] of [
    ["пустой ID доставки", { id: " ", messageId: "message", recipientCharacterId: "npc", channel: "email", deliveredAtMinute: 0 }],
    ["пустой ID сообщения", { id: "delivery", messageId: " ", recipientCharacterId: "npc", channel: "email", deliveredAtMinute: 0 }],
    ["пустой ID получателя", { id: "delivery", messageId: "message", recipientCharacterId: " ", channel: "email", deliveredAtMinute: 0 }],
    ["неизвестный канал", { id: "delivery", messageId: "message", recipientCharacterId: "npc", channel: "telepathy", deliveredAtMinute: 0 }],
    ["отрицательное время", { id: "delivery", messageId: "message", recipientCharacterId: "npc", channel: "email", deliveredAtMinute: -1 }],
    ["дробное время", { id: "delivery", messageId: "message", recipientCharacterId: "npc", channel: "email", deliveredAtMinute: 1.5 }],
] as const) {
    let thrown = false;
    try {
        createMessageDelivery(input as never);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

let deliveredBeforeCreationThrown = false;
try {
    createMessageDelivery({
        id: "delivery-early",
        messageId: "message",
        recipientCharacterId: "npc",
        channel: "email",
        deliveredAtMinute: 99,
    }, 100);
} catch {
    deliveredBeforeCreationThrown = true;
}
assert(
    deliveredBeforeCreationThrown,
    "Запрет доставки раньше создания сообщения: OK",
);

let invalidCreationTimeThrown = false;
try {
    createMessageDelivery({
        id: "delivery-invalid-time",
        messageId: "message",
        recipientCharacterId: "npc",
        channel: "email",
        deliveredAtMinute: 100,
    }, -1);
} catch {
    invalidCreationTimeThrown = true;
}
assert(invalidCreationTimeThrown, "Валидация времени создания сообщения: OK");

console.log("Создание записи доставки: OK");
console.log("Фиксация конкретного получателя и канала: OK");
console.log("Отдельные доставки одной публикации разным NPC: OK");
console.log("Повторная доставка хранится отдельно: OK");
console.log("Проверка хронологии доставки: OK");
console.log("Валидация полей и времени: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
