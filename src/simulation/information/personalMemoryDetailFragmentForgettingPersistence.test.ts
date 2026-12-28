import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";
import { createPersonalMemoryDetailFragmentRetentionRecord } from "./personalMemoryDetailFragmentRetentionRecord";
import {
    createPersonalMemoryDetailFragmentForgettingRecord,
} from "./personalMemoryDetailFragmentForgettingPersistence";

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
    id: "memory-persistence",
    characterId: "npc-persistence",
    sourceType: "conversation",
    sourceId: "conversation-persistence",
    occurredAtMinute: 0,
    formedAtMinute: 10,
    importance: 50,
    emotionalValence: 0,
    emotionalIntensity: 50,
    summary: "Разговор о поездке.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-persistence",
    detailType: "spoken_words",
    content: "Друг предложил поехать завтра.",
    importance: 50,
    formedAtMinute: 10,
});
const fragment = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "fragment-persistence", fragmentType: "time", content: "завтра", orderIndex: 0, importance: 50 },
])[0];
const previous = createPersonalMemoryDetailFragmentRetentionRecord(
    memory,
    detail,
    fragment,
    { id: "retention-initial", retention: 100, recordedAtMinute: 10 },
);
const forgettingSettings = {
    baseHalfLifeMinutes: 100,
    fragmentImportanceRetentionFactor: 0,
    memoryEmotionalIntensityRetentionFactor: 0,
    individualRetentionMultiplier: 1,
};
const persistenceSettings = { minimumRetentionChange: 5 };

const belowThreshold = createPersonalMemoryDetailFragmentForgettingRecord(
    memory, detail, fragment, previous, 15,
    forgettingSettings, persistenceSettings, "retention-too-early",
);
assert(belowThreshold === null, "Изменение ниже порога не создаёт запись: OK");

const atThreshold = createPersonalMemoryDetailFragmentForgettingRecord(
    memory, detail, fragment, previous, 18,
    forgettingSettings, persistenceSettings, "retention-at-threshold",
);
assert(atThreshold !== null, "Изменение на пороге фиксируется: OK");
assert(atThreshold?.changeReason === "forgetting", "Причина записи — естественное забывание: OK");
assert(atThreshold?.previousRecordId === previous.id, "Сохраняется ссылка на предыдущий снимок: OK");
assert(atThreshold !== null && atThreshold.retention < previous.retention, "Сохранность плавно снижается: OK");
assert(previous.retention === 100, "Исходный снимок остаётся неизменным: OK");

const laterFromOriginal = createPersonalMemoryDetailFragmentForgettingRecord(
    memory, detail, fragment, previous, 20,
    forgettingSettings, persistenceSettings, "retention-later",
);
assert(laterFromOriginal !== null, "Расчёт продолжается от последнего сохранённого снимка: OK");
assert(
    laterFromOriginal !== null && laterFromOriginal.recordedAtMinute === 20,
    "Время записи соответствует текущему расчёту: OK",
);

expectError(
    () => createPersonalMemoryDetailFragmentForgettingRecord(
        memory, detail, fragment, previous, 20,
        forgettingSettings, { minimumRetentionChange: 0 }, "invalid-threshold",
    ),
    "нулевой порог",
);
expectError(
    () => createPersonalMemoryDetailFragmentForgettingRecord(
        memory, detail, fragment, previous, 20,
        forgettingSettings, { minimumRetentionChange: 101 }, "invalid-threshold",
    ),
    "порог выше 100",
);
expectError(
    () => createPersonalMemoryDetailFragmentForgettingRecord(
        memory, detail, fragment, previous, 20,
        forgettingSettings, persistenceSettings, " ",
    ),
    "пустой ID",
);
expectError(
    () => createPersonalMemoryDetailFragmentForgettingRecord(
        memory, detail, fragment, previous, 5,
        forgettingSettings, persistenceSettings, "past-time",
    ),
    "время раньше снимка",
);

console.log("Пороговая фиксация заметного забывания: OK");
console.log("Фиксация при достижении точного порога: OK");
console.log("Расчёт от последнего сохранённого снимка: OK");
console.log("Причина, хронология и неизменность истории: OK");
console.log("Валидация порога, времени и ID: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
