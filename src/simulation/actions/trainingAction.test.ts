
import {
    train,
} from "./gameActions";

import {
    getPlayerCharacter,
    resetPlayerCharacter,
    updatePlayerCharacter,
    calculateTrainingResult,
    calculateTrainingEnergyCost,
} from "../character";

import type {
    TrainingSession,
} from "../character";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import {
    updateNeed,
} from "../needs";


function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}


function resetTestState(): void {
    resetPlayerCharacter();

    initializeGameTime(
        { year: 2026, month: 1, day: 1 },
        { hour: 8, minute: 0 },
    );
}


function testSuccessfulTraining(): void {
    console.log("\n--- Успешная тренировка ---");

    resetTestState();

    const session: TrainingSession = {
        discipline: "strength",
        intensity: "moderate",
        durationMinutes: 30,
    };

    const initialCharacter = getPlayerCharacter();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    const expectedResult = calculateTrainingResult(
        session,
        initialCharacter.physical,
    );

    const expectedEnergyCost = calculateTrainingEnergyCost(
        session,
        initialCharacter.physical,
        initialCharacter.inventory,
    );

    const expectedEnergy =
        initialCharacter.needs.needs.energy -
        expectedEnergyCost;

    const expectedWeight =
        initialCharacter.body.weightKg +
        expectedResult.muscleMassGainKg;

    train(session);

    const character = getPlayerCharacter();

    const elapsedTime =
        getGameTimeState().clock.totalMinutes -
        initialTime;

    assert(
        elapsedTime === session.durationMinutes,
        "Игровое время должно увеличиться на длительность тренировки.",
    );

    assert(
        Math.abs(
            character.needs.needs.energy - expectedEnergy,
        ) < 0.001,
        "Энергия должна списываться ровно один раз.",
    );

    assert(
        character.physical.strength >
        initialCharacter.physical.strength,
        "Сила должна увеличиться.",
    );

    assert(
        character.physical.endurance >
        initialCharacter.physical.endurance,
        "Выносливость должна увеличиться.",
    );

    assert(
        character.physical.fitness >
        initialCharacter.physical.fitness,
        "Физическая форма должна увеличиться.",
    );

    assert(
        character.body.muscleMassKg >
        initialCharacter.body.muscleMassKg,
        "Мышечная масса должна увеличиться.",
    );

    assert(
        Math.abs(
            character.body.weightKg - expectedWeight,
        ) < 0.001,
        "Общий вес должен увеличиться вместе с мышечной массой.",
    );

    assert(
        character.currentActivity === "standing",
        "После тренировки персонаж должен вернуться к стоянию.",
    );

    assert(
        character.needs.lastUpdatedMinute ===
        getGameTimeState().clock.totalMinutes,
        "Время обновления потребностей должно совпадать с игровым временем.",
    );

    console.log("Расход энергии: OK");
    console.log("Продвижение времени: OK");
    console.log("Рост физических характеристик: OK");
    console.log("Рост мышечной массы и веса: OK");
    console.log("Возврат к стоянию: OK");
}


function testInsufficientEnergy(): void {
    console.log("\n--- Недостаток энергии ---");

    resetTestState();

    const session: TrainingSession = {
        discipline: "strength",
        intensity: "high",
        durationMinutes: 60,
    };

    const character = getPlayerCharacter();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    const initialStrength =
        character.physical.strength;

    const initialMuscleMass =
        character.body.muscleMassKg;

    updatePlayerCharacter({
        ...character,
        needs: updateNeed(
            character.needs,
            "energy",
            -100,
        ),
    });

    train(session);

    const updatedCharacter = getPlayerCharacter();

    const elapsedTime =
        getGameTimeState().clock.totalMinutes -
        initialTime;

    assert(
        elapsedTime === 0,
        "При недостатке энергии игровое время не должно изменяться.",
    );

    assert(
        updatedCharacter.physical.strength === initialStrength,
        "При отказе от тренировки сила не должна изменяться.",
    );

    assert(
        updatedCharacter.body.muscleMassKg === initialMuscleMass,
        "При отказе от тренировки мышечная масса не должна изменяться.",
    );

    assert(
        updatedCharacter.needs.needs.energy === 0,
        "Энергия не должна становиться отрицательной.",
    );

    assert(
        updatedCharacter.currentActivity === "standing",
        "После отказа персонаж должен вернуться к стоянию.",
    );

    console.log("Отказ при недостатке энергии: OK");
    console.log("Отсутствие изменений характеристик: OK");
    console.log("Отсутствие расхода времени: OK");
}


function testExcessivePhysicalFatigue(): void {
    console.log("\n--- Чрезмерная физиологическая усталость ---");

    resetTestState();

    const session: TrainingSession = {
        discipline: "strength",
        intensity: "moderate",
        durationMinutes: 30,
    };

    const initialCharacter = getPlayerCharacter();

    const initialTime =
        getGameTimeState().clock.totalMinutes;

    // Устанавливаем усталость выше порога отказа.
    updatePlayerCharacter({
        ...initialCharacter,
        physicalFatigue: 85,
    });

    const characterBeforeTraining = getPlayerCharacter();

    train(session);

    const updatedCharacter = getPlayerCharacter();

    const elapsedTime =
        getGameTimeState().clock.totalMinutes -
        initialTime;

    assert(
        elapsedTime === 0,
        "При чрезмерной усталости игровое время не должно изменяться.",
    );

    assert(
        updatedCharacter.needs.needs.energy ===
        characterBeforeTraining.needs.needs.energy,
        "При отказе энергия не должна расходоваться.",
    );

    assert(
        JSON.stringify(updatedCharacter.physical) ===
        JSON.stringify(characterBeforeTraining.physical),
        "Физические характеристики не должны изменяться.",
    );

    assert(
        JSON.stringify(updatedCharacter.body) ===
        JSON.stringify(characterBeforeTraining.body),
        "Состав тела не должен изменяться.",
    );

    assert(
        updatedCharacter.physicalFatigue === 85,
        "Физиологическая усталость не должна изменяться.",
    );

    assert(
        updatedCharacter.currentActivity === "standing",
        "При отказе персонаж должен оставаться в состоянии стояния.",
    );

    assert(
        updatedCharacter.needs.lastUpdatedMinute ===
        characterBeforeTraining.needs.lastUpdatedMinute,
        "Время обновления потребностей не должно изменяться.",
    );

    console.log("Отказ при чрезмерной усталости: OK");
    console.log("Отсутствие расхода энергии: OK");
    console.log("Отсутствие изменений характеристик и тела: OK");
    console.log("Сохранение физиологической усталости: OK");
    console.log("Отсутствие продвижения времени: OK");
    console.log("Сохранение активности standing: OK");
}


function runTrainingActionTests(): void {
    console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ ТРЕНИРОВОК ===");

    testSuccessfulTraining();
    testInsufficientEnergy();
    testExcessivePhysicalFatigue();

    console.log("\n=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}


runTrainingActionTests();
