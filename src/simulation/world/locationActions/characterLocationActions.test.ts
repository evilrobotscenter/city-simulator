
import {
    initializeWorld,
    resetWorld,
    registerCharacterLocation,
    moveCharacter,
    getCharacterLocationActions,
} from "../";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(message);
    }
}

function runTests(): void {
    console.log("=== ТЕСТЫ ДЕЙСТВИЙ ПЕРСОНАЖА В ЛОКАЦИЯХ ===");

    resetWorld();
    initializeWorld();

    registerCharacterLocation("test_player", "harbor");

    const initialActions =
        getCharacterLocationActions("test_player");

    assert(
        initialActions.length === 3,
        "Неверные действия терминала.",
    );

    console.log("Действия в начальной локации: OK");

    moveCharacter("test_player", "harbor_waiting_hall");

    const waitingActions =
        getCharacterLocationActions("test_player");

    assert(
        waitingActions.length === 2,
        "Действия не обновились после перемещения.",
    );

    console.log("Обновление действий после перемещения: OK");

    moveCharacter("test_player", "harbor_ticket_office");

    const ticketActions =
        getCharacterLocationActions("test_player");

    assert(
        ticketActions.length === 1,
        "Неверные действия касс.",
    );

    console.log("Действия в кассах: OK");

    moveCharacter("test_player", "harbor_docks");

    const docksActions =
        getCharacterLocationActions("test_player");

    assert(
        docksActions.length === 0,
        "У причалов не должно быть доступных действий.",
    );

    console.log("Проверка локации без действий: OK");

    assert(
        getCharacterLocationActions("unknown").length === 0,
        "Неизвестный персонаж должен возвращать пустой список.",
    );

    console.log("Обработка неизвестного персонажа: OK");

    resetWorld();

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
