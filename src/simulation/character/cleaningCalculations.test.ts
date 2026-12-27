
import {
    calculateCleaningDuration,
} from "./cleaningCalculations";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

function assertThrows(
    callback: () => void,
    message: string,
): void {
    let errorThrown = false;

    try {
        callback();
    } catch {
        errorThrown = true;
    }

    assert(errorThrown, message);
}

function testBaseDuration(): void {
    const duration = calculateCleaningDuration(
        30,
        100,
        0,
    );

    assert(
        duration === 30,
        "При полной энергии и отсутствии усталости время уборки должно совпадать с базовым.",
    );

    console.log("Базовая продолжительность уборки: OK");
}

function testLowEnergy(): void {
    const normalDuration = calculateCleaningDuration(
        30,
        100,
        0,
    );

    const tiredDuration = calculateCleaningDuration(
        30,
        20,
        0,
    );

    assert(
        tiredDuration > normalDuration,
        "Низкая энергия должна увеличивать продолжительность уборки.",
    );

    console.log("Влияние низкой энергии: OK");
}

function testPhysicalFatigue(): void {
    const normalDuration = calculateCleaningDuration(
        30,
        100,
        0,
    );

    const tiredDuration = calculateCleaningDuration(
        30,
        100,
        100,
    );

    assert(
        tiredDuration > normalDuration,
        "Физиологическая усталость должна увеличивать продолжительность уборки.",
    );

    console.log("Влияние физиологической усталости: OK");
}

function testCombinedFatigue(): void {
    const energyOnly = calculateCleaningDuration(
        30,
        20,
        0,
    );

    const physicalFatigueOnly = calculateCleaningDuration(
        30,
        100,
        100,
    );

    const combined = calculateCleaningDuration(
        30,
        20,
        100,
    );

    assert(
        combined > energyOnly,
        "Совместная усталость должна сильнее влиять на уборку, чем одна низкая энергия.",
    );

    assert(
        combined > physicalFatigueOnly,
        "Совместная усталость должна сильнее влиять на уборку, чем одна физиологическая усталость.",
    );

    console.log("Совместное влияние двух факторов: OK");
}

function testInvalidDuration(): void {
    assertThrows(
        () => calculateCleaningDuration(0, 100, 0),
        "Нулевая продолжительность должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningDuration(-10, 100, 0),
        "Отрицательная продолжительность должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningDuration(30.5, 100, 0),
        "Дробная продолжительность должна отклоняться.",
    );

    console.log("Защита от некорректной продолжительности: OK");
}

function testInvalidFatigue(): void {
    assertThrows(
        () => calculateCleaningDuration(30, 100, -1),
        "Отрицательная физиологическая усталость должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningDuration(30, 100, 101),
        "Физиологическая усталость выше 100 должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningDuration(30, 100, NaN),
        "Некорректная физиологическая усталость должна отклоняться.",
    );

    console.log("Защита от некорректной физиологической усталости: OK");
}

function testInvalidEnergy(): void {
    assertThrows(
        () => calculateCleaningDuration(30, -1, 0),
        "Отрицательная энергия должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningDuration(30, 101, 0),
        "Энергия выше 100 должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningDuration(30, NaN, 0),
        "Некорректная энергия должна отклоняться.",
    );

    console.log("Защита от некорректной энергии: OK");
}

testBaseDuration();
testLowEnergy();
testPhysicalFatigue();
testCombinedFatigue();
testInvalidDuration();
testInvalidFatigue();
testInvalidEnergy();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
