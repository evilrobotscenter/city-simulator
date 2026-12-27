
import {
    registerLocationActions,
} from "./locationActionState";

export function initializeLocationActions(): void {
    registerLocationActions({
        locationId: "harbor",
        actions: [
            {
                id: "rest",
                name: "Отдохнуть",
                description: "Немного передохнуть в морском терминале.",
                durationMinutes: 30,
                enabled: true,
            },
            {
                id: "buy_ticket",
                name: "Купить билет",
                description: "Приобрести билет на паром.",
                durationMinutes: 10,
                enabled: true,
            },
            {
                id: "walk",
                name: "Осмотреть терминал",
                description: "Осмотреть здание морского терминала.",
                durationMinutes: 15,
                enabled: true,
            },
        ],
    });

    registerLocationActions({
        locationId: "harbor_waiting_hall",
        actions: [
            {
                id: "rest",
                name: "Посидеть",
                description: "Отдохнуть в зале ожидания.",
                durationMinutes: 30,
                enabled: true,
            },
            {
                id: "sleep",
                name: "Вздремнуть",
                description: "Попробовать немного поспать.",
                durationMinutes: 60,
                enabled: true,
            },
        ],
    });

    registerLocationActions({
        locationId: "harbor_ticket_office",
        actions: [
            {
                id: "buy_ticket",
                name: "Купить билет",
                description: "Купить билет на паром в кассе.",
                durationMinutes: 10,
                enabled: true,
            },
        ],
    });

    registerLocationActions({
        locationId: "harbor_promenade",
        actions: [
            {
                id: "walk",
                name: "Прогуляться",
                description: "Пройтись по морской набережной.",
                durationMinutes: 20,
                enabled: true,
            },
            {
                id: "rest",
                name: "Отдохнуть у моря",
                description: "Посидеть и полюбоваться морем.",
                durationMinutes: 30,
                enabled: true,
            },
        ],
    });
}
