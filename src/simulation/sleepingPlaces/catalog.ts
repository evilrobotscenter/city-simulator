
import type {
    SleepingPlaceDefinition,
    SleepingPlaceType,
} from "./types";

const sleepingPlaces: Record<
    SleepingPlaceType,
    SleepingPlaceDefinition
> = {
    bed: {
        type: "bed",
        name: "Кровать",
        description: "Полноценное спальное место.",
    },

    sofa: {
        type: "sofa",
        name: "Диван",
        description: "Можно использовать для сна, но комфорт ниже.",
    },

    floor: {
        type: "floor",
        name: "Пол",
        description: "Вынужденный вариант для сна.",
    },
};

export function getSleepingPlaceDefinition(
    type: SleepingPlaceType,
): SleepingPlaceDefinition {
    return sleepingPlaces[type];
}

export function getAllSleepingPlaceDefinitions():
    SleepingPlaceDefinition[] {
    return Object.values(sleepingPlaces);
}
