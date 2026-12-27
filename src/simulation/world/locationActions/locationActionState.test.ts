
import {
    registerLocation,
    clearLocations,
} from "../locations";

import {
    registerLocationActions,
    getLocationActions,
    getEnabledLocationActions,
    setLocationActionEnabled,
    clearLocationActions,
} from "./locationActionState";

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
    let thrown = false;

    try {
        callback();
    } catch {
        thrown = true;
    }

    assert(thrown, message);
}

function prepare(): void {
    clearLocationActions();
    clearLocations();

    registerLocation({
        id: "harbor",
        name: "Морской терминал",
        description: "Главный морской терминал.",
        type: "facility",
        parentLocationId: null,
        accessible: true,
    });
}

function runTests(): void {
    console.log("=== ТЕСТЫ ДЕЙСТВИЙ ЛОКАЦИЙ ===");

    prepare();

    registerLocationActions({
        locationId: "harbor",
        actions: [
            {
                id: "rest",
                name: "Отдохнуть",
                description: "Отдых в зале ожидания.",
                durationMinutes: 30,
                enabled: true,
            },
            {
                id: "buy_ticket",
                name: "Купить билет",
                description: "Покупка билета на паром.",
                durationMinutes: 10,
                enabled: false,
            },
        ],
    });

    console.log("Регистрация действий: OK");

    assert(
        getLocationActions("harbor").length === 2,
        "Ожидалось два действия.",
    );

    console.log("Получение списка действий: OK");

    assert(
        getEnabledLocationActions("harbor").length === 1,
        "Ожидалось одно включённое действие.",
    );

    console.log("Фильтрация доступных действий: OK");

    setLocationActionEnabled(
        "harbor",
        "buy_ticket",
        true,
    );

    assert(
        getEnabledLocationActions("harbor").length === 2,
        "Действие не включилось.",
    );

    console.log("Включение действия: OK");

    setLocationActionEnabled(
        "harbor",
        "rest",
        false,
    );

    assert(
        getEnabledLocationActions("harbor").length === 1,
        "Действие не выключилось.",
    );

    console.log("Выключение действия: OK");

    assertThrows(
        () => registerLocationActions({
            locationId: "harbor",
            actions: [],
        }),
        "Повторная регистрация должна быть запрещена.",
    );

    console.log("Защита от дубликатов локаций: OK");

    assertThrows(
        () => registerLocationActions({
            locationId: "unknown",
            actions: [],
        }),
        "Неизвестная локация должна быть отклонена.",
    );

    console.log("Защита от неизвестных локаций: OK");

    assertThrows(
        () => registerLocationActions({
            locationId: "harbor",
            actions: [
                {
                    id: "rest",
                    name: "Отдых",
                    description: "",
                    durationMinutes: 10,
                    enabled: true,
                },
                {
                    id: "rest",
                    name: "Ещё отдых",
                    description: "",
                    durationMinutes: 20,
                    enabled: true,
                },
            ],
        }),
        "Дубликаты действий должны быть запрещены.",
    );

    console.log("Защита от дубликатов действий: OK");

    assertThrows(
        () => setLocationActionEnabled(
            "harbor",
            "sleep",
            true,
        ),
        "Несуществующее действие должно быть отклонено.",
    );

    console.log("Защита от неизвестных действий: OK");

    clearLocationActions();

    assert(
        getLocationActions("harbor").length === 0,
        "Действия не были очищены.",
    );

    console.log("Очистка действий: OK");

    clearLocations();

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runTests();
