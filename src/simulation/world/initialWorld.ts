import {
    registerLocation,
    getAllLocations,
    clearLocations,
} from "./locations";

import {
    registerRoomCondition,
    clearRoomConditions,
} from "./roomConditions";

import {
    initializeLocationActions,
    clearLocationActions,
} from "./locationActions";

import {
    initializeLocationConnections,
    clearLocationConnections,
} from "./connections";

let worldInitialized = false;

export function initializeWorld(): void {
    if (worldInitialized) {
        return;
    }

    // Район порта
    registerLocation({
        id: "harbor_district",
        name: "Портовый район",
        description: "Прибрежный район вокруг морского терминала.",
        type: "district",
        parentLocationId: null,
        accessible: true,
    });

    // Морской терминал
    registerLocation({
        id: "harbor",
        name: "Морской терминал",
        description: "Морской вокзал, куда прибывают паромы.",
        type: "facility",
        parentLocationId: "harbor_district",
        accessible: true,
    });

    // Помещения терминала
    registerLocation({
        id: "harbor_waiting_hall",
        name: "Зал ожидания",
        description: "Зал для пассажиров, ожидающих отправления.",
        type: "room",
        parentLocationId: "harbor",
        accessible: true,
    });

    registerLocation({
        id: "harbor_ticket_office",
        name: "Кассы",
        description: "Кассовая зона морского терминала.",
        type: "room",
        parentLocationId: "harbor",
        accessible: true,
    });

    registerLocation({
        id: "harbor_docks",
        name: "Выход к причалам",
        description: "Территория выхода к прибывающим и отправляющимся паромам.",
        type: "facility",
        parentLocationId: "harbor",
        accessible: true,
    });

    // Открытые территории портового района
    registerLocation({
        id: "harbor_square",
        name: "Портовая площадь",
        description: "Площадь перед морским терминалом.",
        type: "street",
        parentLocationId: "harbor_district",
        accessible: true,
    });

    registerLocation({
        id: "harbor_promenade",
        name: "Портовая набережная",
        description: "Прогулочная зона вдоль морского побережья.",
        type: "street",
        parentLocationId: "harbor_district",
        accessible: true,
    });

    // Каждое помещение получает отдельное динамическое состояние чистоты.
    for (const location of getAllLocations()) {
        if (location.type === "room") {
            registerRoomCondition(location.id);
        }
    }

    // Действия начальных локаций
    initializeLocationActions();

    // Переходы между начальными локациями
    initializeLocationConnections();

    worldInitialized = true;
}

export function resetWorld(): void {
    clearLocationActions();
    clearLocationConnections();
    clearRoomConditions();
    clearLocations();

    worldInitialized = false;
}
