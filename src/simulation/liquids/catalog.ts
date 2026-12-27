
import type {
    LiquidDefinition,
} from "./types";

const liquids: LiquidDefinition[] = [
    {
        id: "water",
        name: "Вода",
        category: "water",
        drinkable: true,
        description: "Обычная питьевая вода.",
        thirstRestore: 25,
        calories: 0,
    },
    {
        id: "dirty_water",
        name: "Грязная вода",
        category: "water",
        drinkable: false,
        description: "Загрязнённая вода, непригодная для питья.",
        thirstRestore: 0,
        calories: 0,
    },
    {
        id: "gasoline",
        name: "Бензин",
        category: "fuel",
        drinkable: false,
        description: "Автомобильное топливо.",
        thirstRestore: 0,
        calories: 0,
    },
    {
        id: "alcohol",
        name: "Алкоголь",
        category: "alcohol",
        drinkable: false,
        description: "Спиртосодержащая жидкость.",
        thirstRestore: 0,
        calories: 0,
    },
];

export function getLiquidDefinition(
    liquidId: string,
): LiquidDefinition | undefined {
    return liquids.find(
        (liquid) => liquid.id === liquidId,
    );
}

export function getAllLiquidDefinitions(): readonly LiquidDefinition[] {
    return liquids;
}
