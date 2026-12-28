import { createPersonalMemoryRecord } from "./personalMemoryRecord";
import { createPersonalMemoryDetailRecord } from "./personalMemoryDetailRecord";
import { createPersonalMemoryDetailFragmentRecords } from "./personalMemoryDetailFragmentRecord";
import {
    createPersonalMemoryDetailFragmentRetentionRecord,
    revisePersonalMemoryDetailFragmentRetentionRecord,
} from "./personalMemoryDetailFragmentRetentionRecord";
import { calculatePersonalMemoryDetailFragmentForgetting } from "./personalMemoryDetailFragmentForgetting";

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
    sourceType: "conversation",
    sourceId: "conversation-1",
    occurredAtMinute: 100,
    formedAtMinute: 110,
    importance: 60,
    emotionalValence: 20,
    emotionalIntensity: 50,
    summary: "Друг предложил вместе поехать за город.",
});
const detail = createPersonalMemoryDetailRecord(memory, {
    id: "detail-1",
    detailType: "spoken_words",
    content: "Друг предложил вместе поехать за город завтра.",
    importance: 70,
    formedAtMinute: 110,
});
const fragments = createPersonalMemoryDetailFragmentRecords(detail, [
    { id: "core", fragmentType: "action", content: "предложил поехать", orderIndex: 0, importance: 90 },
    { id: "minor", fragmentType: "time", content: "завтра", orderIndex: 1, importance: 10 },
]);
const core = fragments[0];
const minor = fragments[1];
const settings = {
    baseHalfLifeMinutes: 100,
    fragmentImportanceRetentionFactor: 2,
    memoryEmotionalIntensityRetentionFactor: 1,
    individualRetentionMultiplier: 1,
};

const initial = createPersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, core,
    { id: "core-retention-1", retention: 100, recordedAtMinute: 110 },
);
const initialMinor = createPersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, minor,
    { id: "minor-retention-1", retention: 100, recordedAtMinute: 110 },
);

const afterHalfLife = calculatePersonalMemoryDetailFragmentForgetting(
    memory, detail, core, initial, 310, settings,
);
assert(
    Math.abs(afterHalfLife.effectiveHalfLifeMinutes - 330) < 0.000001,
    "Эффективный период учитывает важность и эмоции: OK",
);
assert(
    Math.abs(afterHalfLife.retention - 100 * Math.pow(2, -200 / 330)) < 0.000001,
    "Экспоненциальное снижение за прошедшее время: OK",
);
assert(afterHalfLife.elapsedMinutes === 200, "Расчёт прошедшего времени: OK");

const minorResult = calculatePersonalMemoryDetailFragmentForgetting(
    memory, detail, minor, initialMinor, 310, settings,
);
assert(
    afterHalfLife.retention > minorResult.retention,
    "Важный фрагмент сохраняется лучше второстепенного: OK",
);

const strongerEmotion = calculatePersonalMemoryDetailFragmentForgetting(
    { ...memory, emotionalIntensity: 100 },
    detail,
    core,
    initial,
    310,
    settings,
);
assert(
    strongerEmotion.retention > afterHalfLife.retention,
    "Эмоциональная интенсивность замедляет забывание: OK",
);

const strongerIndividualRetention = calculatePersonalMemoryDetailFragmentForgetting(
    memory, detail, core, initial, 310,
    { ...settings, individualRetentionMultiplier: 2 },
);
assert(
    strongerIndividualRetention.retention > afterHalfLife.retention,
    "Индивидуальный множитель влияет на сохранность: OK",
);

const revised = revisePersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, core, initial,
    {
        id: "core-retention-2",
        retentionChange: -15,
        recordedAtMinute: 150,
        changeReason: "forgetting",
    },
);
assert(revised.retention === 85, "Создание следующего снимка: OK");
assert(revised.appliedChange === -15, "Фиксация фактически применённого изменения: OK");
assert(revised.previousRecordId === initial.id, "Связь с предыдущей записью: OK");
assert(initial.retention === 100, "Предыдущая запись остаётся неизменной: OK");

const clamped = revisePersonalMemoryDetailFragmentRetentionRecord(
    memory, detail, core, revised,
    {
        id: "core-retention-3",
        retentionChange: 50,
        recordedAtMinute: 160,
        changeReason: "reminder",
    },
);
assert(clamped.retention === 100 && clamped.appliedChange === 15, "Ограничение диапазоном 0..100: OK");

expectError(
    () => createPersonalMemoryDetailFragmentRetentionRecord(
        memory, detail, core,
        { id: "bad", retention: 101, recordedAtMinute: 110 },
    ),
    "начальная сохранность вне диапазона",
);
expectError(
    () => revisePersonalMemoryDetailFragmentRetentionRecord(
        memory, detail, core, initial,
        { id: "core-retention-1", retentionChange: -1, recordedAtMinute: 120, changeReason: "forgetting" },
    ),
    "повторный ID",
);
expectError(
    () => calculatePersonalMemoryDetailFragmentForgetting(
        memory, detail, core, initial, 100, settings,
    ),
    "время раньше снимка",
);
expectError(
    () => calculatePersonalMemoryDetailFragmentForgetting(
        memory, detail, core, initial, 310,
        { ...settings, baseHalfLifeMinutes: 0 },
    ),
    "некорректные настройки",
);
expectError(
    () => calculatePersonalMemoryDetailFragmentForgetting(
        memory, detail, minor, initial, 310, settings,
    ),
    "снимок другого фрагмента",
);

const wrongOwner = { ...core, characterId: "npc-2" };
expectError(
    () => createPersonalMemoryDetailFragmentRetentionRecord(
        memory, detail, wrongOwner,
        { id: "wrong-owner", retention: 100, recordedAtMinute: 110 },
    ),
    "несовпадающий владелец",
);

console.log("Начальная сохранность и история фрагмента: OK");
console.log("Экспоненциальное забывание и расчёт времени: OK");
console.log("Влияние важности, эмоций и индивидуальности: OK");
console.log("Независимая сохранность разных фрагментов: OK");
console.log("Ограничение диапазона и неизменность истории: OK");
console.log("Валидация связей, времени и настроек: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
