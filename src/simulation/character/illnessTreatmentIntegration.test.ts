
import {
    getPlayerCharacter,
    updatePlayerCharacter,
    resetPlayerCharacter,
} from "./store";

import {
    addIllness,
} from "./illnessSimulation";

import {
    treatIllness,
} from "../actions/gameActions";

import {
    getGameTimeState,
    initializeGameTime,
} from "../time/store";

import {
    clearNotifications,
    getNotifications,
} from "../../app/notifications";

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ЛЕЧЕНИЯ ЗАБОЛЕВАНИЯ ===");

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

// Добавляем заболевание.
character = {
    ...character,

    health: addIllness(character.health, {
        id: "treatment-test-illness",
        name: "Инфекция",
        description: "Тестовое инфекционное заболевание",
        severityValue: 40,
        contractedAt: 0,
        contagious: true,
        recoveryProgress: 0,
        requiresTreatment: true,
    }),

    // Добавляем один антисептик.
    inventory: {
        ...character.inventory,
        items: [
            ...character.inventory.items,
            {
                itemId: "antiseptic",
                quantity: 1,
            },
        ],
    },
};

updatePlayerCharacter(character);

console.log(
    "Заболеваний до лечения:",
    getPlayerCharacter().health.illnesses.length,
);

// Выполняем игровое действие.
treatIllness(
    "treatment-test-illness",
    "antiseptic",
);

const updatedCharacter = getPlayerCharacter();

const illness = updatedCharacter.health.illnesses.find(
    (item) => item.id === "treatment-test-illness",
);

if (!illness) {
    throw new Error("Заболевание неожиданно исчезло.");
}

if (illness.recoveryProgress !== 5) {
    throw new Error(
        `Ожидался прогресс 5, получено ${illness.recoveryProgress}.`,
    );
}

console.log("Прогресс восстановления: OK");

if (illness.requiresTreatment) {
    throw new Error("Необходимость лечения не была снята.");
}

console.log("Снятие необходимости лечения: OK");

// Проверяем расход антисептика.
const remainingAntiseptic = updatedCharacter.inventory.items
    .filter((item) => item.itemId === "antiseptic")
    .reduce((total, item) => total + item.quantity, 0);

if (remainingAntiseptic !== 0) {
    throw new Error(
        `Ожидалось 0 антисептиков, осталось ${remainingAntiseptic}.`,
    );
}

console.log("Расход антисептика: OK");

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
        notification.message.includes("Антисептик"),
);

if (!successNotification) {
    throw new Error(
        "Уведомление об успешном лечении не найдено.",
    );
}

console.log("Уведомление: OK");

console.log("=== ИНТЕГРАЦИОННЫЙ ТЕСТ ПРОЙДЕН ===");
