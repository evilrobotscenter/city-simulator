
import type { GameScreen } from "../../app/types";
import { renderGameLayout } from "../layout/GameLayout";

export function getScreenTemplate(screen: GameScreen): string {
  switch (screen) {
    case "menu":
      return `
        <main class="main-screen">
          <div class="ambient ambient-one"></div>
          <div class="ambient ambient-two"></div>

          <header class="topbar">
            <div class="brand-small">CS <span>STUDIOS</span></div>
            <div class="topbar-status"><span class="status-dot"></span> АВТОНОМНЫЙ МИР</div>
          </header>

          <section class="hero">
            <div class="hero-content">
              <div class="eyebrow"><span></span> ИСТОРИЯ НАЧИНАЕТСЯ ЗДЕСЬ</div>
              <h1>CITY<span>SIMULATOR</span></h1>
              <p class="subtitle">Город живёт своей жизнью. Даже когда ты этого не видишь.</p>

              <div class="menu-list">
                <button class="menu-button primary" data-action="new-game">
                  <span class="button-number">01</span>
                  <span class="button-label">Новая игра</span>
                  <span class="button-arrow">↗</span>
                </button>

                <button class="menu-button" data-action="continue">
                  <span class="button-number">02</span>
                  <span class="button-label">Продолжить</span>
                  <span class="button-arrow">→</span>
                </button>

                <button class="menu-button" data-action="load">
                  <span class="button-number">03</span>
                  <span class="button-label">Загрузить игру</span>
                  <span class="button-arrow">→</span>
                </button>

                <button class="menu-button" data-action="settings">
                  <span class="button-number">04</span>
                  <span class="button-label">Настройки</span>
                  <span class="button-arrow">→</span>
                </button>
              </div>

              <div class="age-notice">
                <span class="age-mark">18+</span>
                <span>Игра предназначена для совершеннолетней аудитории.<br>Все персонажи игрового мира — взрослые.</span>
              </div>
            </div>

            <div class="hero-visual">
              <div class="visual-frame">
                <div class="visual-sky"></div>
                <div class="sun-glow"></div>
                <div class="city-silhouette city-back"></div>
                <div class="city-silhouette city-front"></div>
                <div class="water"></div>
                <div class="visual-caption">
                  <span>01 / 04</span>
                  <span>НОВЫЙ ГОРОД · НОВАЯ ЖИЗНЬ</span>
                </div>
              </div>
              <div class="vertical-label">A LIVING WORLD — 2026</div>
            </div>
          </section>

          <footer class="footer">
            <span>CITY SIMULATOR <span class="muted">/ EARLY DEVELOPMENT</span></span>
            <span>ВЕРСИЯ 0.1.0 <span class="footer-separator">•</span> ПРОТОТИП</span>
          </footer>
        </main>
      `;

    case "new-game":
      return `
        <main class="sub-screen">
          <button class="back-button" data-action="menu">← НАЗАД</button>
          <div class="sub-content">
            <div class="eyebrow"><span></span> НОВАЯ ИСТОРИЯ</div>
            <h2>С чего всё<br><span>начинается?</span></h2>
            <p>Ты прибываешь в незнакомый приморский город. У тебя есть возможность начать всё заново. Но город уже живёт собственной жизнью.</p>

            <div class="info-panel">
              <div><span class="info-label">МЕСТО</span><strong>Морской терминал</strong></div>
              <div><span class="info-label">ВРЕМЯ</span><strong>Начало истории</strong></div>
              <div><span class="info-label">МИР</span><strong>Живой и автономный</strong></div>
            </div>

            <button class="action-button" data-action="intro">
              Начать пролог <span>↗</span>
            </button>

            <p class="small-note">Создание персонажа и параметры новой игры будут добавлены отдельно.</p>
          </div>
        </main>
      `;

    case "intro":
      return `
        <main class="sub-screen intro-screen">
          <button class="back-button" data-action="menu">← В ГЛАВНОЕ МЕНЮ</button>

          <div class="intro-content">
            <div class="eyebrow"><span></span> ПРОЛОГ · ПРИБЫТИЕ</div>
            <div class="intro-date">ДЕНЬ ПЕРВЫЙ</div>
            <h2>Новый город.<br><span>Новая жизнь.</span></h2>

            <p>Паром медленно приближается к причалу. За стеклом виднеются портовые краны, жилые кварталы и огни набережной.</p>
            <p>Впереди незнакомый город. Ты ещё не знаешь ни его улиц, ни его жителей. А они пока не знают тебя.</p>
            
            <button class="action-button" data-action="game">
                Войти в город <span>↗</span>
            </button>

            <div class="intro-divider"></div>
            <p class="small-note">Это демонстрационный экран пролога. Полноценная игровая сцена будет разработана позднее.</p>
          </div>
        </main>
      `;

    case "continue":
      return `
        <main class="sub-screen">
          <button class="back-button" data-action="menu">← НАЗАД</button>
          <div class="sub-content">
            <div class="eyebrow"><span></span> ПРОДОЛЖЕНИЕ</div>
            <h2>Твоя история<br><span>ждёт тебя.</span></h2>
            <p>Здесь появится последнее сохранение.</p>
            <div class="empty-state">ПОКА НЕТ СОХРАНЁННЫХ ИГР</div>
          </div>
        </main>
      `;

    case "load":
      return `
        <main class="sub-screen">
          <button class="back-button" data-action="menu">← НАЗАД</button>
          <div class="sub-content">
            <div class="eyebrow"><span></span> СОХРАНЕНИЯ</div>
            <h2>Загрузка<br><span>игры.</span></h2>
            <p>Список сохранений появится после реализации системы сохранения.</p>
            <div class="empty-state">СОХРАНЕНИЯ ОТСУТСТВУЮТ</div>
          </div>
        </main>
      `;

    case "settings":
      return `
        <main class="sub-screen">
          <button class="back-button" data-action="menu">← НАЗАД</button>
          <div class="sub-content">
            <div class="eyebrow"><span></span> ПАРАМЕТРЫ ПРИЛОЖЕНИЯ</div>
            <h2>Настройки<span>.</span></h2>

            <div class="settings-row">
              <div>
                <strong>Уменьшить анимацию</strong>
                <p>Отключает декоративные движения интерфейса.</p>
              </div>

              <button
                class="toggle-button ${getReducedMotionClass()}"
                data-action="motion"
              >
                ${getReducedMotionLabel()}
              </button>
            </div>

            <p class="small-note">Другие настройки появятся по мере разработки.</p>
          </div>
        </main>
      `;

case "game":
    return renderGameLayout({
        showHud: true,
        content: `
            <button class="back-button" data-action="menu">
                ← В ГЛАВНОЕ МЕНЮ
            </button>

            <div class="sub-content">
                <div class="eyebrow"><span></span> ИГРОВОЙ МИР</div>

                <h2>Город<br><span>оживает.</span></h2>

                <p>Игровая сцена будет подключена на следующем этапе разработки.</p>

                <div class="game-actions">
                    <button class="action-button" data-action="eat">
                        Поесть (25 минут) <span>↗</span>
                    </button>

                    <button class="action-button" data-action="drink-water">
                        Выпить воды (5 минут) <span>↗</span>
                    </button>

                    <button class="action-button" data-action="rest">
                        Отдохнуть (60 минут) <span>↗</span>
                    </button>

                    <button class="action-button" data-action="take-shower">
                        Принять душ (20 минут) <span>↗</span>
                    </button>

                    <button class="action-button" data-action="sleep">
                        Лечь спать (8 часов) <span>↗</span>
                    </button>
                </div>
            </div>
        `,
    });
  }
}

function getReducedMotionClass(): string {
  return document.body.classList.contains("reduced-motion") ? "enabled" : "";
}

function getReducedMotionLabel(): string {
  return document.body.classList.contains("reduced-motion") ? "ВКЛ" : "ВЫКЛ";
}
