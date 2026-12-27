
import {
    createCharacter,
} from "./characterState";

import {
    getCharacterActivity,
    canStartActivity,
    setCharacterActivity,
} from "./activityState";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

function testDefaultActivity(): void {
    const character = createCharacter(
        "activity_test_1",
        "Анна",
        25,
    );

    assert(
        getCharacterActivity(character) === "standing",
        "Новый персонаж должен начинать со стояния.",
    );

    console.log("Начальная активность: OK");
}

function testAllowedTransitions(): void {
    assert(
        canStartActivity("standing", "walking"),
        "Переход от стояния к ходьбе должен быть разрешён.",
    );

    assert(
        canStartActivity("walking", "running"),
        "Переход от ходьбы к бегу должен быть разрешён.",
    );

    assert(
        canStartActivity("resting", "sleeping"),
        "Переход от отдыха ко сну должен быть разрешён.",
    );

    assert(
        canStartActivity("standing", "cleaning"),
        "Переход от стояния к уборке должен быть разрешён.",
    );

    assert(
        canStartActivity("cleaning", "standing"),
        "После уборки должен быть разрешён возврат к стоянию.",
    );

    console.log("Разрешённые переходы: OK");
}

function testForbiddenTransitions(): void {
    assert(
        !canStartActivity("sleeping", "running"),
        "Нельзя переходить от сна непосредственно к бегу.",
    );

    assert(
        !canStartActivity("running", "sleeping"),
        "Нельзя переходить от бега непосредственно ко сну.",
    );

    assert(
        !canStartActivity("cleaning", "running"),
        "Нельзя начинать бег непосредственно во время уборки.",
    );

    assert(
        !canStartActivity("cleaning", "sleeping"),
        "Нельзя переходить от уборки непосредственно ко сну.",
    );

    console.log("Запрещённые переходы: OK");
}

function testActivityChange(): void {
    const character = createCharacter(
        "activity_test_2",
        "Мария",
        28,
    );

    const updatedCharacter = setCharacterActivity(
        character,
        "walking",
    );

    assert(
        updatedCharacter.currentActivity === "walking",
        "Активность персонажа должна измениться на ходьбу.",
    );

    assert(
        character.currentActivity === "standing",
        "Исходный персонаж не должен изменяться.",
    );

    console.log("Изменение активности без мутации: OK");
}

function testCleaningActivityChange(): void {
    const character = createCharacter(
        "activity_test_3",
        "Елена",
        30,
    );

    const cleaningCharacter = setCharacterActivity(
        character,
        "cleaning",
    );

    assert(
        cleaningCharacter.currentActivity === "cleaning",
        "Персонаж должен перейти к уборке.",
    );

    const finishedCharacter = setCharacterActivity(
        cleaningCharacter,
        "standing",
    );

    assert(
        finishedCharacter.currentActivity === "standing",
        "После уборки персонаж должен вернуться к стоянию.",
    );

    assert(
        character.currentActivity === "standing",
        "Исходный персонаж не должен изменяться.",
    );

    console.log("Начало и завершение уборки: OK");
}

function testInvalidActivityChange(): void {
    const character = createCharacter(
        "activity_test_4",
        "Ольга",
        30,
    );

    const walkingCharacter = setCharacterActivity(
        character,
        "walking",
    );

    let errorThrown = false;

    try {
        setCharacterActivity(
            walkingCharacter,
            "sleeping",
        );
    } catch {
        errorThrown = true;
    }

    assert(
        errorThrown,
        "Нельзя переходить от ходьбы непосредственно ко сну.",
    );

    console.log("Защита от недопустимой смены активности: OK");
}

function testSameActivityTransition(): void {
    assert(
        !canStartActivity("cleaning", "cleaning"),
        "Нельзя повторно начать уже выполняемую уборку.",
    );

    console.log("Защита от повторного запуска активности: OK");
}

testDefaultActivity();
testAllowedTransitions();
testForbiddenTransitions();
testActivityChange();
testCleaningActivityChange();
testInvalidActivityChange();
testSameActivityTransition();

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
