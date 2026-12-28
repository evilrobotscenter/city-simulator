import type { PersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";
import {
    createPersonalMemoryDetailFragmentDistortionRecord,
} from "./personalMemoryDetailFragmentDistortionRecord";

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

const reconstruction: PersonalMemoryDetailFragmentReconstructionRecord = {
    id: "reconstruction-distortion",
    fragmentRecallRecordId: "fragment-recall-distortion",
    fragmentId: "fragment-distortion",
    detailId: "detail-distortion",
    memoryId: "memory-distortion",
    characterId: "npc-distortion",
    detailRecallRecordId: "detail-recall-distortion",
    recallRecordId: "recall-distortion",
    reconstructedContent: "Друг предложил поехать за город.",
    reconstructionCompleteness: 85,
    confidence: 75,
    reconstructedAtMinute: 100,
};

const first = createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
    id: "distortion-first",
    distortionType: "substitution",
    trigger: "spontaneous_recall",
    distortedContent: "Брат предложил поехать за город.",
    confidence: 90,
    distortedAtMinute: 120,
});
assert(first.reconstructionRecordId === reconstruction.id, "Связь с исходной реконструкцией: OK");
assert(first.distortedContent !== reconstruction.reconstructedContent, "Новая версия отличается от реконструкции: OK");
assert(first.confidence === 90, "Уверенность хранится отдельно от исходной реконструкции: OK");
assert(first.previousDistortionRecordId === undefined, "Первая версия не имеет предыдущего искажения: OK");

const second = createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
    id: "distortion-second",
    distortionType: "misattribution",
    trigger: "retelling",
    distortedContent: "Сосед предложил поехать за город.",
    confidence: 95,
    distortedAtMinute: 140,
}, first);
assert(second.previousDistortionRecordId === first.id, "Последовательная связь версий искажения: OK");
assert(second.distortedContent !== first.distortedContent, "Новая версия отличается от предыдущей: OK");
assert(second.reconstructionRecordId === first.reconstructionRecordId, "Вся цепочка сохраняет исходную реконструкцию: OK");

expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: reconstruction.id,
        distortionType: "other",
        trigger: "other",
        distortedContent: "Другая версия содержания.",
        confidence: 50,
        distortedAtMinute: 120,
    }),
    "ID совпадает с исходной реконструкцией",
);

expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-no-change",
        distortionType: "other",
        trigger: "other",
        distortedContent: reconstruction.reconstructedContent,
        confidence: 50,
        distortedAtMinute: 120,
    }),
    "содержание не изменилось относительно реконструкции",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-empty",
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: " ",
        confidence: 50,
        distortedAtMinute: 120,
    }),
    "пустое содержание",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-confidence",
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: "Кто-то другой предложил поездку.",
        confidence: 101,
        distortedAtMinute: 120,
    }),
    "уверенность выше 100",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-time",
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: "Кто-то другой предложил поездку.",
        confidence: 50,
        distortedAtMinute: 99,
    }),
    "искажение раньше реконструкции",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-before-previous",
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: "Кто-то другой предложил поездку.",
        confidence: 50,
        distortedAtMinute: 119,
    }, first),
    "искажение раньше предыдущей версии",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: first.id,
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: "Кто-то другой предложил поездку.",
        confidence: 50,
        distortedAtMinute: 130,
    }, first),
    "повторный ID предыдущей версии",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-wrong-chain",
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: "Кто-то другой предложил поездку.",
        confidence: 50,
        distortedAtMinute: 130,
    }, { ...first, fragmentId: "another-fragment" }),
    "предыдущая версия от другого фрагмента",
);
expectError(
    () => createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
        id: "distortion-wrong-reconstruction",
        distortionType: "intrusion",
        trigger: "association",
        distortedContent: "Кто-то другой предложил поездку.",
        confidence: 50,
        distortedAtMinute: 130,
    }, { ...first, reconstructionRecordId: "another-reconstruction" }),
    "предыдущая версия от другой реконструкции",
);

const originalReconstruction = { ...reconstruction };
const originalFirst = { ...first };
createPersonalMemoryDetailFragmentDistortionRecord(reconstruction, {
    id: "distortion-immutable",
    distortionType: "sequence_confusion",
    trigger: "repeated_recall",
    distortedContent: "После поездки друг предложил встретиться.",
    confidence: 35,
    distortedAtMinute: 160,
}, first);
assert(
    reconstruction.reconstructedContent === originalReconstruction.reconstructedContent &&
    reconstruction.confidence === originalReconstruction.confidence &&
    first.distortedContent === originalFirst.distortedContent &&
    first.distortedAtMinute === originalFirst.distortedAtMinute,
    "Создание искажения не перезаписывает исходную реконструкцию и историю: OK",
);

console.log("Фиксация первой версии искажения: OK");
console.log("Независимая уверенность NPC: OK");
console.log("Последовательная история искажений: OK");
console.log("Проверка различия содержания и хронологии: OK");
console.log("Проверка принадлежности предыдущей версии: OK");
console.log("Неизменность исходной реконструкции и истории: OK");
console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
