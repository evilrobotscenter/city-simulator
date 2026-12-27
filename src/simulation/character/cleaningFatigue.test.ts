
import {
    calculateCleaningFatigue,
    calculateCleaningFatigueResistance,
} from "./cleaningFatigue";

import type {
    PhysicalAttributes,
} from "./physicalTypes";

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

const averagePhysical: PhysicalAttributes = {
    strength: 25,
    endurance: 50,
    fitness: 50,
};

function testBaseFatigue(): void {
    const fatigue = calculateCleaningFatigue(
        60,
        averagePhysical,
    );

    assert(
        fatigue === 4.25,
        "Час уборки должен создавать ожидаемую усталость.",
    );

    console.log("Базовое накопление усталости: OK");
}


function testDurationInfluence(): void {
    const shortWork = calculateCleaningFatigue(
        30,
        averagePhysical,
    );

    const longWork = calculateCleaningFatigue(
        120,
        averagePhysical,
    );

    assert(
        longWork > shortWork,
        "Продолжительная уборка должна создавать больше усталости.",
    );

    const expectedLongWork = shortWork * 4;

    assert(
        Math.abs(longWork - expectedLongWork) <= 0.02,
        "Усталость должна пропорционально зависеть от продолжительности с учётом округления.",
    );

    console.log("Влияние продолжительности: OK");
}


function testIntensityInfluence(): void {
    const light = calculateCleaningFatigue(
        60,
        averagePhysical,
        0.5,
    );

    const moderate = calculateCleaningFatigue(
        60,
        averagePhysical,
        1,
    );

    const intense = calculateCleaningFatigue(
        60,
        averagePhysical,
        1.5,
    );

    assert(
        light < moderate && moderate < intense,
        "Высокая интенсивность должна увеличивать усталость.",
    );

    console.log("Влияние интенсивности: OK");
}

function testPhysicalResistance(): void {
    const untrained: PhysicalAttributes = {
        strength: 20,
        endurance: 20,
        fitness: 20,
    };

    const trained: PhysicalAttributes = {
        strength: 80,
        endurance: 80,
        fitness: 80,
    };

    const untrainedFatigue = calculateCleaningFatigue(
        60,
        untrained,
    );

    const trainedFatigue = calculateCleaningFatigue(
        60,
        trained,
    );

    assert(
        trainedFatigue < untrainedFatigue,
        "Подготовленный персонаж должен меньше уставать от уборки.",
    );

    console.log("Влияние физической подготовки: OK");
}

function testFatigueResistance(): void {
    const resistance = calculateCleaningFatigueResistance(
        averagePhysical,
    );

    assert(
        resistance >= 0.7 && resistance <= 1,
        "Сопротивляемость усталости должна находиться в допустимом диапазоне.",
    );

    console.log("Расчёт сопротивляемости усталости: OK");
}

function testInvalidDuration(): void {
    assertThrows(
        () => calculateCleaningFatigue(0, averagePhysical),
        "Нулевая продолжительность должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningFatigue(-10, averagePhysical),
        "Отрицательная продолжительность должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningFatigue(30.5, averagePhysical),
        "Дробная продолжительность должна отклоняться.",
    );

    console.log("Защита от некорректной продолжительности: OK");
}

function testInvalidIntensity(): void {
    assertThrows(
        () => calculateCleaningFatigue(60, averagePhysical, 0.4),
        "Слишком низкая интенсивность должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningFatigue(60, averagePhysical, 1.6),
        "Слишком высокая интенсивность должна отклоняться.",
    );

    console.log("Защита от некорректной интенсивности: OK");
}

function testInvalidPhysicalAttributes(): void {
    const invalidPhysical: PhysicalAttributes = {
        strength: 20,
        endurance: 101,
        fitness: 50,
    };

    assertThrows(
        () => calculateCleaningFatigue(60, invalidPhysical),
        "Некорректная выносливость должна отклоняться.",
    );

    assertThrows(
        () => calculateCleaningFatigueResistance({
            strength: 20,
            endurance: 50,
            fitness: -1,
        }),
        "Некорректная физическая форма должна отклоняться.",
    );

    console.log("Защита от некорректных физических характеристик: OK");
}

testBaseFatigue();
testDurationInfluence();
testIntensityInfluence();
testPhysicalResistance();
testFatigueResistance();
testInvalidDuration();
testInvalidIntensity();
testInvalidPhysicalAttributes();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
