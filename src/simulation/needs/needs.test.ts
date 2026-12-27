
import {
    createNeedsProfile,
    updateNeed,
    advanceNeeds,
} from "./index";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function runNeedsTests(): void {
    console.log("=== ТЕСТЫ ПОТРЕБНОСТЕЙ ===");

    // Создание профиля
    let profile = createNeedsProfile("player");

    assert(profile.needs.hunger === 85, "Начальный голод");
    assert(profile.needs.thirst === 90, "Начальная жажда");
    assert(profile.needs.energy === 90, "Начальная энергия");
    assert(profile.needs.health === 100, "Начальное здоровье");

    // Изменение голода
    profile = updateNeed(profile, "hunger", -25);

    assert(profile.needs.hunger === 60, "Уменьшение голода");

    // Ограничение значений
    profile = updateNeed(profile, "hunger", -100);

    assert(profile.needs.hunger === 0, "Минимальное значение");

    profile = updateNeed(profile, "hunger", 200);

    assert(profile.needs.hunger === 100, "Максимальное значение");

    // Один час бодрствования
    profile = createNeedsProfile("player");

    profile = advanceNeeds(profile, 60, {
        activity: "standing",
    });

    assert(profile.needs.hunger === 84.2, "Расход голода");
    assert(profile.needs.thirst === 88.8, "Расход жажды");
    assert(profile.needs.hygiene === 94.85, "Расход гигиены");
    assert(
        profile.needs.energy === 90,
        "Энергия не меняется при бодрствовании",
    );

    // Энергия не меняется во время сна
    profile = createNeedsProfile("player", {
        energy: 50,
    });

    profile = advanceNeeds(profile, 60, {
        activity: "sleeping",
    });

    assert(
        profile.needs.energy === 50,
        "Энергия не меняется во время сна",
    );

    // Энергия не меняется во время отдыха
    profile = createNeedsProfile("player", {
        energy: 50,
    });

    profile = advanceNeeds(profile, 60, {
        activity: "resting",
    });

    assert(
        profile.needs.energy === 50,
        "Энергия не меняется во время отдыха",
    );

    // Энергия не меняется при ходьбе
    profile = createNeedsProfile("player", {
        energy: 50,
    });

    profile = advanceNeeds(profile, 60, {
        activity: "walking",
    });

    assert(
        profile.needs.energy === 50,
        "Энергия не меняется при ходьбе",
    );

    // Проверка обновления времени
    assert(
        profile.lastUpdatedMinute === 60,
        "Обновление времени потребностей",
    );

    // Повторное обновление в тот же момент
    const unchangedProfile = advanceNeeds(
        profile,
        60,
        {
            activity: "standing",
        },
    );

    assert(
        unchangedProfile === profile,
        "Повторное обновление без изменения времени",
    );

    // Нельзя перематывать потребности назад
    let errorCaught = false;

    try {
        advanceNeeds(profile, 30, {
            activity: "standing",
        });
    } catch {
        errorCaught = true;
    }

    assert(errorCaught, "Защита от обратного времени");

    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

runNeedsTests();
