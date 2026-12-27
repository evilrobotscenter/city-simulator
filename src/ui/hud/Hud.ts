import {
    getPlayerCharacter,
} from "../../simulation/character";

export interface HudData {
    day: number;
    date: string;
    time: string;
    location: string;
    money: number;
}

export function renderHud(data: HudData): string {
    const character = getPlayerCharacter();
    const needs = character.needs.needs;

    return `
        <div class="hud-container">
            <div class="hud-section hud-time">
                <span class="hud-label">ИГРОВОЙ ДЕНЬ</span>
                <strong>${data.day}</strong>
                <span class="hud-value">${data.date}</span>
                <span class="hud-value">${data.time}</span>
            </div>

            <div class="hud-section hud-location">
                <span class="hud-label">ТЕКУЩЕЕ МЕСТО</span>
                <strong>${data.location}</strong>
            </div>

            <div class="hud-section hud-money">
                <span class="hud-label">СРЕДСТВА</span>
                <strong>${data.money.toLocaleString("ru-RU")} ₽</strong>
            </div>

            <div class="hud-section hud-needs">
                <span class="hud-label">СОСТОЯНИЕ</span>
                <span class="hud-value">Сытость: ${Math.round(needs.hunger)}%</span>
                <span class="hud-value">Жажда: ${Math.round(needs.thirst)}%</span>
                <span class="hud-value">Энергия: ${Math.round(needs.energy)}%</span>
                <span class="hud-value">Гигиена: ${Math.round(needs.hygiene)}%</span>
                <span class="hud-value">Настроение: ${Math.round(needs.mood)}%</span>
                <span class="hud-value">Здоровье: ${Math.round(needs.health)}%</span>
            </div>
        </div>
    `;
}