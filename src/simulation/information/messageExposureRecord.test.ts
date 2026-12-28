import {
    createMessageExposureRecord,
} from "./messageExposureRecord";
import { createInformationMessage } from "./informationMessage";
import { createMessageDelivery } from "./messageDelivery";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

const message = createInformationMessage({
    id: "message-1",
    authorType: "character",
    authorId: "npc-author",
    content: "Сегодня в парке будет фестиваль.",
    claimIds: ["claim-1"],
    createdAtMinute: 100,
});

const delivery = createMessageDelivery({
    id: "delivery-1",
    messageId: message.id,
    recipientCharacterId: "npc-reader",
    channel: "direct_message",
    deliveredAtMinute: 110,
}, message.createdAtMinute);

const exposure = createMessageExposureRecord({
    id: "exposure-1",
    exposureType: "read",
    exposedAtMinute: 115,
}, delivery, message);

assert(exposure.deliveryId === delivery.id, "Связь с конкретной доставкой: OK");
assert(exposure.messageId === message.id, "Связь с версией сообщения: OK");
assert(exposure.characterId === delivery.recipientCharacterId, "Определение получателя: OK");
assert(exposure.exposureType === "read", "Фиксация прочтения: OK");

const repeatedExposure = createMessageExposureRecord({
    id: "exposure-2",
    exposureType: "read",
    exposedAtMinute: 130,
}, delivery, message);
assert(
    repeatedExposure.id !== exposure.id &&
    repeatedExposure.characterId === exposure.characterId,
    "Повторное прочтение создаёт отдельную запись: OK",
);

const phoneDelivery = createMessageDelivery({
    id: "delivery-phone",
    messageId: message.id,
    recipientCharacterId: "npc-listener",
    channel: "phone_call",
    deliveredAtMinute: 120,
}, message.createdAtMinute);
const heard = createMessageExposureRecord({
    id: "exposure-heard",
    exposureType: "heard",
    exposedAtMinute: 125,
}, phoneDelivery, message);
assert(heard.exposureType === "heard", "Фиксация услышанного сообщения: OK");

const publicDelivery = createMessageDelivery({
    id: "delivery-public",
    messageId: message.id,
    recipientCharacterId: "npc-viewer",
    channel: "public_feed",
    deliveredAtMinute: 120,
}, message.createdAtMinute);
const viewed = createMessageExposureRecord({
    id: "exposure-viewed",
    exposureType: "viewed",
    exposedAtMinute: 125,
}, publicDelivery, message);
assert(viewed.exposureType === "viewed", "Фиксация просмотра публикации: OK");

for (const [label, input] of [
    ["пустой ID", { id: " ", exposureType: "read", exposedAtMinute: 120 }],
    ["неизвестный тип ознакомления", { id: "exposure", exposureType: "ignored", exposedAtMinute: 120 }],
    ["отрицательное время", { id: "exposure", exposureType: "read", exposedAtMinute: -1 }],
    ["дробное время", { id: "exposure", exposureType: "read", exposedAtMinute: 120.5 }],
] as const) {
    let thrown = false;
    try {
        createMessageExposureRecord(input as never, delivery, message);
    } catch {
        thrown = true;
    }
    assert(thrown, `Валидация: ${label}: OK`);
}

const anotherMessage = createInformationMessage({
    id: "message-other",
    authorType: "character",
    authorId: "npc-author",
    content: "Другое сообщение.",
    claimIds: ["claim-2"],
    createdAtMinute: 100,
});
let mismatchedMessageThrown = false;
try {
    createMessageExposureRecord({
        id: "exposure-mismatch",
        exposureType: "read",
        exposedAtMinute: 120,
    }, delivery, anotherMessage);
} catch {
    mismatchedMessageThrown = true;
}
assert(mismatchedMessageThrown, "Запрет подмены версии сообщения: OK");

let beforeDeliveryThrown = false;
try {
    createMessageExposureRecord({
        id: "exposure-early",
        exposureType: "read",
        exposedAtMinute: 109,
    }, delivery, message);
} catch {
    beforeDeliveryThrown = true;
}
assert(beforeDeliveryThrown, "Ознакомление не раньше доставки: OK");

let incompatibleChannelThrown = false;
try {
    createMessageExposureRecord({
        id: "exposure-wrong-channel",
        exposureType: "heard",
        exposedAtMinute: 120,
    }, delivery, message);
} catch {
    incompatibleChannelThrown = true;
}
assert(incompatibleChannelThrown, "Проверка соответствия канала типу ознакомления: OK");

console.log("Создание записи ознакомления: OK");
console.log("Связь с доставкой, сообщением и получателем: OK");
console.log("Повторное ознакомление хранится отдельно: OK");
console.log("Поддержка прочтения, прослушивания и просмотра: OK");
console.log("Проверка хронологии и канала: OK");
console.log("Валидация данных и связей: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
