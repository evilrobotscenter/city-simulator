
import {
    calculateMovementTime,
} from "./movementTime";

import {
    calculateActivityEfficiency,
} from "../../character/activityEfficiency";

console.log("=== ТЕСТЫ УСТАЛОСТИ ПРИ ПЕРЕДВИЖЕНИИ ===");

function assert(
    condition: boolean,
    message: string,
): asserts condition {
    if (!condition) {
        throw new Error(message);
    }
}

const movementModes = [
    {
        mode: "walking",
        activity: "walking",
    },
    {
        mode: "running",
        activity: "running",
    },
    {
        mode: "bicycle",
        activity: "cycling",
    },
] as const;

const fatigueLevels = [
    0,
    40,
    80,
    100,
];

for (const movement of movementModes) {
    const times = fatigueLevels.map((fatigue) => {
        const efficiency = calculateActivityEfficiency(
            movement.activity,
            100,
            fatigue,
        );

        return calculateMovementTime(
            1000,
            movement.mode,
            efficiency,
        );
    });

    for (let i = 1; i < times.length; i++) {
        assert(
            times[i] >= times[i - 1],
            `При ${movement.mode} рост усталости не должен уменьшать время пути.`,
        );
    }

    console.log(
        `${movement.mode}: ${fatigueLevels.map(
            (fatigue, index) =>
                `${fatigue}% — ${times[index]} мин`,
        ).join(", ")}: OK`,
    );
}

// Проверяем влияние обычной энергии.

const energyLevels = [100, 40, 10];

for (const movement of movementModes) {
    const times = energyLevels.map((energy) => {
        const efficiency = calculateActivityEfficiency(
            movement.activity,
            energy,
            0,
        );

        return calculateMovementTime(
            1000,
            movement.mode,
            efficiency,
        );
    });

    assert(
        times[0] <= times[1] && times[1] <= times[2],
        `Низкая энергия должна увеличивать время ${movement.mode}.`,
    );
}

console.log("Влияние обычной энергии: OK");

// Проверяем совместное влияние двух факторов.

const restedTime = calculateMovementTime(
    1000,
    "running",
    calculateActivityEfficiency("running", 100, 0),
);

const combinedFatigueTime = calculateMovementTime(
    1000,
    "running",
    calculateActivityEfficiency("running", 20, 100),
);

assert(
    combinedFatigueTime > restedTime,
    "Совместное влияние энергии и физиологической усталости должно увеличивать время пути.",
);

console.log("Совместное влияние двух факторов: OK");

// Проверяем, что бег теряет больше скорости,
// чем ходьба, при одинаковой физиологической усталости.

const walkingRestedTime = calculateMovementTime(
    1000,
    "walking",
    calculateActivityEfficiency("walking", 100, 0),
);

const walkingTiredTime = calculateMovementTime(
    1000,
    "walking",
    calculateActivityEfficiency("walking", 100, 100),
);

const runningRestedTime = calculateMovementTime(
    1000,
    "running",
    calculateActivityEfficiency("running", 100, 0),
);

const runningTiredTime = calculateMovementTime(
    1000,
    "running",
    calculateActivityEfficiency("running", 100, 100),
);

assert(
    runningTiredTime - runningRestedTime >
    walkingTiredTime - walkingRestedTime,
    "Усталость должна сильнее увеличивать время бега, чем ходьбы.",
);

console.log("Разница влияния усталости на способы передвижения: OK");

console.log("=== ВСЕ ТЕСТЫ ПРОЙДЕНЫ ===");
