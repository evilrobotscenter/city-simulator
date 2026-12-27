import {
    clearSchedules,
    getSchedule,
    registerSchedule,
    removeSchedule,
    updateSchedule,
} from "./scheduleStore";

import type {
    ScheduleEntry,
} from "./types";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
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

console.log("=== ТЕСТЫ ХРАНИЛИЩА РАСПИСАНИЙ ===");

clearSchedules();

const mondayWork: ScheduleEntry = {
    id: "work",
    type: "work",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
    startMinuteOfDay: 540,
    durationMinutes: 480,
    priority: 90,
    flexibility: 10,
    targetLocationId: "office",
};

registerSchedule("npc_1", [mondayWork]);

const registered = getSchedule("npc_1");

assert(
    registered !== undefined && registered.length === 1,
    "Зарегистрированное расписание должно возвращаться.",
);
console.log("Регистрация и получение расписания: OK");

assertThrows(
    () => registerSchedule("npc_1", []),
    "Нельзя повторно регистрировать расписание одного персонажа.",
);
console.log("Защита от повторной регистрации: OK");

const externalCopy = getSchedule("npc_1");

if (!externalCopy) {
    throw new Error("Не удалось получить копию расписания.");
}

externalCopy[0].days.push("saturday");
externalCopy[0].description = "Изменено снаружи";

const storedAfterExternalMutation = getSchedule("npc_1");

assert(
    storedAfterExternalMutation?.[0].days.length === 5,
    "Изменение полученной копии не должно менять хранилище.",
);
assert(
    storedAfterExternalMutation?.[0].description === undefined,
    "Внешнее изменение записи не должно менять хранилище.",
);
console.log("Защита данных от внешней мутации: OK");

const updatedSchedule: ScheduleEntry = {
    ...mondayWork,
    id: "study",
    type: "study",
    startMinuteOfDay: 600,
    durationMinutes: 120,
    targetLocationId: "university",
};

updateSchedule("npc_1", [updatedSchedule]);

assert(
    getSchedule("npc_1")?.[0].id === "study",
    "Обновление должно полностью заменять расписание.",
);
console.log("Обновление расписания: OK");

assertThrows(
    () => updateSchedule("unknown_npc", []),
    "Нельзя обновлять отсутствующее расписание.",
);
console.log("Защита обновления отсутствующей записи: OK");

assertThrows(
    () => updateSchedule("npc_1", [{
        ...mondayWork,
        priority: 120,
    }]),
    "Некорректное расписание не должно сохраняться.",
);

assert(
    getSchedule("npc_1")?.[0].id === "study",
    "При ошибке новое расписание не должно портить старое.",
);
console.log("Проверка данных перед обновлением: OK");

assert(
    removeSchedule("npc_1"),
    "Удаление существующего расписания должно вернуть true.",
);
assert(
    !removeSchedule("npc_1"),
    "Повторное удаление должно вернуть false.",
);
assert(
    getSchedule("npc_1") === undefined,
    "После удаления расписание не должно находиться.",
);
console.log("Удаление расписания: OK");

registerSchedule("npc_2", []);
clearSchedules();

assert(
    getSchedule("npc_2") === undefined,
    "Очистка должна удалить все расписания.",
);
console.log("Полная очистка хранилища: OK");

assertThrows(
    () => getSchedule("   "),
    "Пустой ID персонажа должен отклоняться.",
);
console.log("Проверка ID персонажа: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
