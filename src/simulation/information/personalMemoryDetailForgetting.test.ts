import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import {
    createPersonalMemoryDetailRetentionRecord,
    revisePersonalMemoryDetailRetentionRecord,
} from "./personalMemoryDetailRetentionRecord";
import { calculatePersonalMemoryDetailForgetting } from "./personalMemoryDetailForgetting";
import { createPersonalMemoryDetailForgettingRecord } from "./personalMemoryDetailForgettingPersistence";

function assert(condition: boolean, message: string): void {
    if (!condition) throw new Error(message);
}

function expectError(action: () => unknown, label: string): void {
    let thrown = false;
    try {
        action();
    } catch {
        thrown = true;
    }
    if (!thrown) throw new Error(`Ожидалась ошибка: ${label}`);
}

const memory = createPersonalMemoryRecord({
    id: "memory-1",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-1",
    occurredAtMinute: 100,
    formedAtMinute: 100,
    importance: 80,
    emotionalValence: 40,
    emotionalIntensity: 60,
    summary: "NPC встретился с другом.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-1",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город.",
    importance: 40,
    formedAtMinute: 100,
});
const initial = createPersonalMemoryDetailRetentionRecord(memory, detail, {
    id: "retention-1",
    retention: 100,
    recordedAtMinute: 100,
});
const settings = {
    baseHalfLifeMinutes: 100,
    detailImportanceRetentionFactor: 1,
    memoryEmotionalIntensityRetentionFactor: 0.5,
    individualRetentionMultiplier: 1,
};

const result = calculatePersonalMemoryDetailForgetting(
    memory, detail, initial, 100, settings,
);
assert(result.retention === 100, "Нулевой прошедший интервал не снижает сохранность: OK");
assert(result.elapsedMinutes === 0, "Интервал времени рассчитан корректно: OK");
assert(result.effectiveHalfLifeMinutes === 170, "Эффективный период учитывает важность детали и эмоциональную интенсивность воспоминания: OK");

const halfLifeResult = calculatePersonalMemoryDetailForgetting(
    memory, detail, initial, 270, settings,
);
assert(Math.abs(halfLifeResult.retention - 50) < 1e-10, "За один эффективный период полуснижения сохранность уменьшается вдвое: OK");

const importantDetail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-important",
    detailType: "participant",
    content: "На встрече присутствовал близкий друг.",
    importance: 100,
    formedAtMinute: 100,
});
const importantRetention = createPersonalMemoryDetailRetentionRecord(memory, importantDetail, {
    id: "retention-important",
    retention: 100,
    recordedAtMinute: 100,
});
const importantResult = calculatePersonalMemoryDetailForgetting(
    memory, importantDetail, importantRetention, 270, settings,
);
assert(importantResult.retention > halfLifeResult.retention, "Важная деталь забывается медленнее: OK");

const emotionallyIntenseMemory = createPersonalMemoryRecord({
    id: "memory-intense",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-intense",
    occurredAtMinute: 100,
    formedAtMinute: 100,
    importance: 80,
    emotionalValence: -90,
    emotionalIntensity: 100,
    summary: "Сильное эмоциональное событие.",
});
const intenseDetail = createPersonalMemoryDetailRecord(emotionallyIntenseMemory, {
    id: "detail-intense",
    detailType: "action",
    content: "Друг обнял NPC.",
    importance: 40,
    formedAtMinute: 100,
});
const intenseInitial = createPersonalMemoryDetailRetentionRecord(emotionallyIntenseMemory, intenseDetail, {
    id: "retention-intense",
    retention: 100,
    recordedAtMinute: 100,
});
const intenseResult = calculatePersonalMemoryDetailForgetting(
    emotionallyIntenseMemory, intenseDetail, intenseInitial, 270, settings,
);
assert(intenseResult.retention > halfLifeResult.retention, "Эмоциональная интенсивность исходного события замедляет забывание деталей: OK");

const revised = revisePersonalMemoryDetailRetentionRecord(memory, detail, initial, {
    id: "retention-2",
    retentionChange: -150,
    recordedAtMinute: 200,
    changeReason: "forgetting",
});
assert(revised.retention === 0, "Сохранность ограничивается снизу нулём: OK");
assert(revised.appliedChange === -100, "Фиксируется фактически применённое изменение: OK");
assert(revised.previousRecordId === initial.id, "Сохраняется связь с предыдущим снимком: OK");
assert(initial.retention === 100, "Предыдущий снимок остаётся неизменным: OK");

const strengthened = revisePersonalMemoryDetailRetentionRecord(memory, detail, revised, {
    id: "retention-3",
    retentionChange: 25,
    recordedAtMinute: 220,
    changeReason: "reminder",
});
assert(strengthened.retention === 25, "Поддерживается отдельное положительное изменение сохранности: OK");

const noPersistence = createPersonalMemoryDetailForgettingRecord(
    memory, detail, initial, 101, settings,
    { minimumRetentionChange: 1 }, "retention-noop",
);
assert(noPersistence === null, "Изменение ниже порога не создаёт запись: OK");

const persisted = createPersonalMemoryDetailForgettingRecord(
    memory, detail, initial, 270, settings,
    { minimumRetentionChange: 1 }, "retention-forgotten",
);
assert(persisted !== null, "Значимое изменение создаёт запись: OK");
assert(persisted?.changeReason === "forgetting", "Сохраняется причина забывания: OK");
assert(persisted?.previousRecordId === initial.id, "Сохраняется ссылка на предыдущую запись: OK");

const snapshot = {
    memory: { ...memory },
    detail: { ...detail },
    initial: { ...initial },
};
calculatePersonalMemoryDetailForgetting(memory, detail, initial, 270, settings);
assert(
    memory.summary === snapshot.memory.summary &&
    detail.content === snapshot.detail.content &&
    initial.retention === snapshot.initial.retention,
    "Расчёт не изменяет воспоминание, деталь или историю сохранности: OK",
);

expectError(
    () => calculatePersonalMemoryDetailForgetting(memory, detail, initial, 99, settings),
    "время раньше предыдущей записи",
);
expectError(
    () => calculatePersonalMemoryDetailForgetting(memory, detail, initial, 200, {
        ...settings, baseHalfLifeMinutes: 0,
    }),
    "некорректный базовый период",
);
expectError(
    () => calculatePersonalMemoryDetailForgetting(memory, detail, initial, 200, {
        ...settings, individualRetentionMultiplier: 0,
    }),
    "нулевой индивидуальный множитель",
);
expectError(
    () => calculatePersonalMemoryDetailForgetting(memory, detail, initial, 200, settings, ),
    "лишний аргумент не используется",
);
const otherMemory = createPersonalMemoryRecord({
    id: "memory-other",
    characterId: "npc-1",
    sourceType: "life_event",
    sourceId: "event-other",
    occurredAtMinute: 100,
    formedAtMinute: 100,
    importance: 20,
    emotionalValence: 0,
    emotionalIntensity: 10,
    summary: "Другое событие.",
});
expectError(
    () => calculatePersonalMemoryDetailForgetting(otherMemory, detail, initial, 200, settings),
    "деталь от другого воспоминания",
);

console.log("Начальная сохранность и независимые снимки: OK");
console.log("Экспоненциальное забывание и период полуснижения: OK");
console.log("Влияние важности детали и эмоциональной интенсивности: OK");
console.log("Границы, история и причина изменения: OK");
console.log("Порог фиксации значимых изменений: OK");
console.log("Неизменность исходных данных: OK");
console.log("Валидация времени, связей и настроек: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
