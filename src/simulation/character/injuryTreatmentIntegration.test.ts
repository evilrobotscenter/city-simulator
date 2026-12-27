
import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    addInjury,
} from "./healthSimulation";

import {
    treatInjury,
} from "../actions/gameActions";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import {
    clearNotifications,
    getNotifications,
} from "../../app/notifications";

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ЛЕЧЕНИЯ ТРАВМЫ ===");

resetPlayerCharacter();
clearNotifications();

initializeGameTime(
    {
        year: 2026,
        month: 1,
        day: 1,
    },
    {
        hour: 8,
        minute: 0,
    },
);

let character = getPlayerCharacter();

// Добавляем травму с кровотечением.
character = {
    ...character,
    health: addInjury(character.health, {
        id: "treatment-test-injury",
        name: "Порез",
        description: "Неглубокий порез руки",
        damage: 10,
        bleeding: true,
        pain: 15,
        occurredAt: 0,
        requiresTreatment: false,
    }),

    // Добавляем один бинт в инвентарь.
    inventory: {
        ...character.inventory,
        items: [
            ...character.inventory.items,
            {
                itemId: "bandage",
                quantity: 1,
            },
        ],
    },
};

updatePlayerCharacter(character);

console.log("Кровотечение до лечения:",
    getPlayerCharacter().health.injuries[0].bleeding);

// Выполняем игровое действие.
treatInjury(
    "treatment-test-injury",
    "bandage",
);

const updatedCharacter = getPlayerCharacter();

const injury = updatedCharacter.health.injuries.find(
    (item) => item.id === "treatment-test-injury",
);

if (!injury) {
    throw new Error("Травма неожиданно исчезла.");
}

if (injury.bleeding) {
    throw new Error("Бинт не остановил кровотечение.");
}

console.log("Остановка кровотечения: OK");

// Проверяем расход бинта.
const remainingBandages = updatedCharacter.inventory.items
    .filter((item) => item.itemId === "bandage")
    .reduce((total, item) => total + item.quantity, 0);

if (remainingBandages !== 0) {
    throw new Error(
        `Ожидалось 0 бинтов, осталось ${remainingBandages}.`,
    );
}

console.log("Расход бинта: OK");

// Проверяем игровое время.
const time = getGameTimeState().clock.time;

if (time.hour !== 8 || time.minute !== 15) {
    throw new Error(
        `Ожидалось 08:15, получено ${time.hour}:${time.minute}.`,
    );
}

console.log("Продвижение времени: OK");

// Проверяем уведомление.
const notifications = getNotifications();

const successNotification = notifications.find(
    (notification) =>
        notification.type === "success" &&
        notification.message.includes("Бинт"),
);

if (!successNotification) {
    throw new Error("Уведомление об успешном лечении не найдено.");
}

console.log("Уведомление: OK");

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ПРОЙДЕН ===");
