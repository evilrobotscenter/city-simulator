import {
    getGameTimeState,
} from "../../simulation/time/store";

import {
    getCurrentCalendarDate,
    getCurrentGameTime,
} from "../../simulation/time";

import {
    renderHud,
} from "../hud/Hud";

import {
    renderNotifications,
} from "../components/Notifications";

export interface GameLayoutOptions {
    content: string;
    showHud?: boolean;
}

const MONTHS = [
    "января",
    "февраля",
    "марта",
    "апреля",
    "мая",
    "июня",
    "июля",
    "августа",
    "сентября",
    "октября",
    "ноября",
    "декабря",
];

const WEEKDAYS = [
    "понедельник",
    "вторник",
    "среда",
    "четверг",
    "пятница",
    "суббота",
    "воскресенье",
];

export function renderGameLayout(options: GameLayoutOptions): string {
    const state = getGameTimeState();
    const calendarDate = getCurrentCalendarDate(state);
    const gameTime = getCurrentGameTime(state);

    const dateLabel = `${WEEKDAYS[
        ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
            .indexOf(calendarDate.weekday)
    ]}, ${calendarDate.day} ${MONTHS[calendarDate.month - 1]} ${calendarDate.year}`;

    const timeLabel = `${String(gameTime.hour).padStart(2, "0")}:${String(gameTime.minute).padStart(2, "0")}`;

    const hud = options.showHud
        ? renderHud({
            day: state.gameDay,
            date: dateLabel,
            time: timeLabel,
            location: "Морской терминал",
            money: 1500,
        })
        : "";

    return `
        <div class="game-layout">
            ${hud}

            ${renderNotifications()}

            <main class="game-content">
                ${options.content}
            </main>
        </div>
    `;
}