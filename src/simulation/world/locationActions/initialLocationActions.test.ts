
import {
    initializeWorld,
    resetWorld,
    getEnabledLocationActions,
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
    console.log("=== ИНТЕГРАЦИОННЫЕ ТЕСТЫ ДЕЙСТВИЙ ЛОКАЦИЙ ===");

    resetWorld();
    initializeWorld();

    const harborActions =
        getEnabledLocationActions("harbor");

    assert(
        harborActions.length === 3,
        "Неверное количество действий терминала.",
    );

    console.log("Действия морского терминала: OK");

    const waitingHallActions =
        getEnabledLocationActions("harbor_waiting_hall");

    assert(
        waitingHallActions.length === 2,
        "Неверное количество действий зала ожидания.",
    );

    console.log("Действия зала ожидания: OK");

    const ticketOfficeActions =
        getEnabledLocationActions("harbor_ticket_office");

    assert(
        ticketOfficeActions.length === 1,
        "Неверное количество действий касс.",
    );

    console.log("Действия касс: OK");

    const promenadeActions =
        getEnabledLocationActions("harbor_promenade");

    assert(
        promenadeActions.length === 2,
        "Неверное количество действий набережной.",
    );

    console.log("Действия набережной: OK");

    const docksActions =
        getEnabledLocationActions("harbor_docks");

    assert(
        docksActions.length === 0,
        "У причалов не должно быть действий.",
    );

    console.log("Проверка пустой локации: OK");

    resetWorld();

    assert(
        getEnabledLocationActions("harbor").length === 0,
        "Действия не очистились при сбросе мира.",
    );

    console.log("Очистка действий вместе с миром: OK");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
