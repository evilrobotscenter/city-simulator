import {
    calculateDishwashingDuration,
    DISHWASHING_MINUTES_PER_UNIT,
} from "./dishwashingCalculations";

function assert(
    condition: boolean,
    message: string,
): void {
    if (!condition) {
        throw new Error(`ТЕСТ НЕ ПРОЙДЕН: ${message}`);
    }
}

function testDishwashingDuration(): void {
    console.log("=== ТЕСТЫ РАСЧЁТА МЫТЬЯ ПОСУДЫ ===");

    const oneDish = calculateDishwashingDuration(1, 100, 0);
    const fiveDishes = calculateDishwashingDuration(5, 100, 0);

    assert(
        oneDish === DISHWASHING_MINUTES_PER_UNIT,
        "Одна единица посуды должна занимать базовое время.",
    );

    assert(
        fiveDishes === DISHWASHING_MINUTES_PER_UNIT * 5,
        "Время должно увеличиваться пропорционально количеству посуды.",
    );

    console.log("Зависимость времени от количества посуды: OK");

    const tiredDuration = calculateDishwashingDuration(5, 40, 50);

    assert(
        tiredDuration > fiveDishes,
        "При низкой энергии и накопленной усталости мытьё должно занимать больше времени.",
    );

    console.log("Влияние энергии и физиологической усталости: OK");

    assert(
        calculateDishwashingDuration(0, 100, 0) === 0,
        "При отсутствии посуды продолжительность должна быть нулевой.",
    );

    console.log("Отсутствие работы при пустой посуде: OK");

    let invalidCountRejected = false;

    try {
        calculateDishwashingDuration(-1, 100, 0);
    } catch {
        invalidCountRejected = true;
    }

    assert(
        invalidCountRejected,
        "Отрицательное количество посуды должно отклоняться.",
    );

    console.log("Проверка некорректного количества: OK");
    console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
}

testDishwashingDuration();
