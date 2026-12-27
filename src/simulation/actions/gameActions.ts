
import {
    advancePlayerTimeBy,
} from "./playerTime";

import {
    getPlayerCharacter,
    updatePlayerCharacter,
    setCharacterActivity,
    consumeFood,
    findAvailableFood,
    drinkLiquid,
    findAvailableDrink,
    calculateTrainingResult,
    calculateCleaningDuration,
    calculateCleaningFatigue,
    calculateTrainingEnergyCost,
    applyTrainingResult,
    applyPhysicalFatigue,
    hasExcessivePhysicalFatigue,
    calculateCookingDuration,
    calculateDishwashingDuration,
} from "../character";

import {
    getTrainingFatigueRefusalLine,
} from "./trainingDialogue";

import type {
    PhysicalActivity,
    TrainingSession,
} from "../character";

import {
    updateNeed,
} from "../needs";

import {
    addNotification,
} from "../../app/notifications";

import {
    getItemDefinition,
} from "../inventory/catalog";

import {
    treatInjury as applyInjuryTreatment,
} from "../character/injuryTreatmentSimulation";

import {
    treatIllness as applyIllnessTreatment,
} from "../character/illnessTreatmentSimulation";

import {
    calculateSleepQuality,
} from "../character/sleepQuality";

import type {
    SleepSurface,
} from "../character/sleepQuality";

import {
    getRecipe,
} from "../cooking/recipeCatalog";

import {
    checkRecipeAvailability,
} from "../cooking/recipeAvailability";

import {
    cookRecipe,
} from "../cooking/cookingOperations";

import {
    isCharacterAtRoomPurpose,
    getCharacterLocation,
} from "../world/movement";

import {
    getLocation,
} from "../world/locations";

import {
    changeRoomCleanliness,
    getRoomCondition,
    useCleanDish,
    washDirtyDishes,
    MAX_DISHES_PER_WASH,
} from "../world/roomConditions";

/**
 * Переключает активность игрока.
 *
 * Перед началом нового действия персонаж сначала
 * возвращается в нейтральное состояние.
 */
function changePlayerActivity(
    activity: PhysicalActivity,
): void {
    let character = getPlayerCharacter();

    if (
        character.currentActivity === activity &&
        activity === "standing"
    ) {
        return;
    }

    if (character.currentActivity === activity) {
        throw new Error(
            `Персонаж уже выполняет активность "${activity}".`,
        );
    }

    if (character.currentActivity !== "standing") {
        character = setCharacterActivity(
            character,
            "standing",
        );
    }

    character = setCharacterActivity(
        character,
        activity,
    );

    updatePlayerCharacter(character);
}


/**
 * Возвращает персонажа в нейтральное состояние.
 */
function finishPlayerActivity(): void {
    const character = getPlayerCharacter();

    if (character.currentActivity === "standing") {
        return;
    }

    updatePlayerCharacter(
        setCharacterActivity(
            character,
            "standing",
        ),
    );
}


/**
 * Приём пищи.
 */
export function eat(): void {
    const character = getPlayerCharacter();

    const foodItemId = findAvailableFood(character);

    if (!foodItemId) {
        addNotification(
            "У вас нет еды.",
            "warning",
        );
        return;
    }

    const foodDefinition = getItemDefinition(foodItemId);

    if (!foodDefinition) {
        return;
    }

    advancePlayerTimeBy(25);

    const updatedCharacter = consumeFood(
        getPlayerCharacter(),
        foodItemId,
    );

    const updatedNeeds = updateNeed(
        updatedCharacter.needs,
        "hunger",
        foodDefinition.hungerRestore ?? 0,
    );

    updatePlayerCharacter({
        ...updatedCharacter,
        needs: updatedNeeds,
    });

    addNotification(
        `Вы съели: ${foodDefinition.name}. Сытость восстановлена на ${foodDefinition.hungerRestore ?? 0}%.`,
        "success",
    );
}


/**
 * Употребление напитка.
 */
export function drinkWater(): void {
    const initialCharacter = getPlayerCharacter();

    const containerId = findAvailableDrink(
        initialCharacter,
        250,
    );

    if (!containerId) {
        addNotification(
            "У вас нет доступных напитков.",
            "warning",
        );
        return;
    }

    advancePlayerTimeBy(5);

    const character = getPlayerCharacter();

    try {
        const updatedCharacter = drinkLiquid(
            character,
            containerId,
            250,
        );

        updatePlayerCharacter(updatedCharacter);

        addNotification(
            "Вы выпили 250 мл напитка.",
            "success",
        );
    } catch (error) {
        addNotification(
            error instanceof Error
                ? error.message
                : "Не удалось выпить напиток.",
            "warning",
        );
    }
}


/**
 * Отдых.
 */
export function rest(): void {
    changePlayerActivity("resting");

    try {
        advancePlayerTimeBy(60);
    } finally {
        finishPlayerActivity();
    }

    addNotification(
        "Вы немного отдохнули.",
        "success",
    );
}


/**
 * Тренировка персонажа.
 *
 * Энергия расходуется отдельно от продвижения времени.
 * Физиологическая усталость накапливается отдельно
 * от обычной энергии.
 */
export function train(
    session: TrainingSession,
): void {
    const character = getPlayerCharacter();

    // Проверяем физиологическую усталость
    // до начала тренировки и смены активности.
    if (
        hasExcessivePhysicalFatigue(
            character.physicalFatigue,
        )
    ) {
        addNotification(
            getTrainingFatigueRefusalLine(),
            "warning",
        );
        return;
    }

    changePlayerActivity("training");

    try {
        const character = getPlayerCharacter();

        // Рассчитываем результат тренировки.
        const trainingResult = calculateTrainingResult(
            session,
            character.physical,
        );

        // Рассчитываем стоимость тренировки.
        const energyCost = calculateTrainingEnergyCost(
            session,
            character.physical,
            character.inventory,
        );

        // Проверяем запас обычной энергии.
        if (character.needs.needs.energy < energyCost) {
            addNotification(
                "Недостаточно энергии для этой тренировки.",
                "warning",
            );
            return;
        }

        // Применяем прирост физических характеристик
        // и мышечной массы.
        const application = applyTrainingResult(
            character.physical,
            character.body,
            trainingResult,
        );

        // Отдельно списываем энергию.
        const updatedNeeds = updateNeed(
            character.needs,
            "energy",
            -energyCost,
        );

        // Обновляем персонажа и накапливаем
        // физиологическую усталость.
        updatePlayerCharacter({
            ...character,
            physical: application.physical,
            body: application.body,
            needs: updatedNeeds,
            physicalFatigue: applyPhysicalFatigue(
                character.physicalFatigue,
                trainingResult.fatigueGenerated,
            ),
        });

        // Продвигаем игровое время.
        // Для активности training обычный расход энергии равен нулю.
        advancePlayerTimeBy(session.durationMinutes);

        addNotification(
            [
                "Тренировка завершена.",
                `Потрачено энергии: ${energyCost}.`,
                `Сила: +${trainingResult.strengthGain.toFixed(2)}.`,
                `Выносливость: +${trainingResult.enduranceGain.toFixed(2)}.`,
                `Физическая форма: +${trainingResult.fitnessGain.toFixed(2)}.`,
                `Мышечная масса: +${trainingResult.muscleMassGainKg.toFixed(3)} кг.`,
                `Физиологическая усталость: ${getPlayerCharacter().physicalFatigue.toFixed(2)}%.`,
            ].join(" "),
            "success",
        );
    } finally {
        finishPlayerActivity();
    }
}

/**
 * Уборка.
 *
 * Продолжительность зависит от энергии и физиологической
 * усталости персонажа.
 *
 * Обычная энергия расходуется через advancePlayerTimeBy(),
 * а физиологическая усталость начисляется отдельно.
 */
/** Сколько пунктов чистоты восстанавливает одна уборка. */
const CLEANING_CLEANLINESS_GAIN = 15;

/**
 * Уборка текущего помещения.
 *
 * Убирать можно только зарегистрированные помещения.
 * Если помещение уже чистое, действие не расходует время
 * и ресурсы персонажа.
 */
export function clean(
    baseDurationMinutes: number,
    intensity: number = 1,
): void {
    const characterLocation = getCharacterLocation("player");

    if (!characterLocation) {
        addNotification(
            "Убирать можно только внутри помещения.",
            "warning",
        );
        return;
    }

    const location = getLocation(
        characterLocation.currentLocationId,
    );

    if (!location || location.type !== "room") {
        addNotification(
            "Убирать можно только внутри помещения.",
            "warning",
        );
        return;
    }

    const roomCondition = getRoomCondition(location.id);

    if (!roomCondition) {
        addNotification(
            "Для этого помещения ещё не настроено состояние чистоты.",
            "warning",
        );
        return;
    }

    if (roomCondition.cleanliness >= 100) {
        addNotification(
            "Помещение уже чистое.",
            "warning",
        );
        return;
    }

    const character = getPlayerCharacter();

    // Рассчитываем фактическую продолжительность уборки.
    const durationMinutes = calculateCleaningDuration(
        baseDurationMinutes,
        character.needs.needs.energy,
        character.physicalFatigue,
    );

    // Рассчитываем накопление физиологической усталости.
    const fatigueGenerated = calculateCleaningFatigue(
        durationMinutes,
        character.physical,
        intensity,
    );

    const initialEnergy = character.needs.needs.energy;

    changePlayerActivity("cleaning");

    try {
        // Начисляем физиологическую усталость.
        updatePlayerCharacter({
            ...getPlayerCharacter(),
            physicalFatigue: applyPhysicalFatigue(
                character.physicalFatigue,
                fatigueGenerated,
            ),
        });

        // Продвигаем игровое время.
        // Расход обычной энергии происходит автоматически.
        advancePlayerTimeBy(durationMinutes);

        // Чистота меняется только после успешного завершения уборки.
        const updatedRoomCondition = changeRoomCleanliness(
            location.id,
            CLEANING_CLEANLINESS_GAIN,
        );

        const updatedCharacter = getPlayerCharacter();
        const energySpent = Math.max(
            0,
            initialEnergy - updatedCharacter.needs.needs.energy,
        );

        addNotification(
            [
                "Уборка завершена.",
                `Чистота помещения: ${updatedRoomCondition.cleanliness}%.`,
                `Затрачено времени: ${durationMinutes} мин.`,
                `Потрачено энергии: ${energySpent.toFixed(2)}.`,
                `Физиологическая усталость: ${updatedCharacter.physicalFatigue.toFixed(2)}%.`,
            ].join(" "),
            "success",
        );
    } finally {
        finishPlayerActivity();
    }
}

/** Сколько пунктов чистоты теряет кухня после приготовления одного блюда. */
const COOKING_CLEANLINESS_LOSS = 2;

/**
 * Приготовление блюда по рецепту.
 *
 * Простые блюда можно готовить без кухни.
 * Для обычных блюд требуется помещение кухни.
 *
 * Ингредиенты списываются только после успешного
 * продвижения игрового времени.
 */
export function cook(recipeId: string): void {
    const recipe = getRecipe(recipeId);

    if (!recipe) {
        addNotification(
            "Такой рецепт не найден.",
            "warning",
        );
        return;
    }

    const character = getPlayerCharacter();

    const isAtKitchen = isCharacterAtRoomPurpose(
        "player",
        "kitchen",
    );

    const availability = checkRecipeAvailability(
        recipe,
        character.inventory,
        isAtKitchen,
    );

    if (!availability.available) {
        if (availability.missingKitchen) {
            addNotification(
                "Для приготовления этого блюда нужна кухня.",
                "warning",
            );
            return;
        }

        addNotification(
            "Недостаточно ингредиентов для приготовления.",
            "warning",
        );
        return;
    }

    // Если готовим на кухне, заранее проверяем её состояние и запас посуды.
    // Это не позволяет потратить время и ингредиенты, если чистых тарелок нет.
    const kitchenLocation = isAtKitchen
        ? getCharacterLocation("player")
        : undefined;
    const kitchenLocationId = kitchenLocation?.currentLocationId;

    if (isAtKitchen) {
        if (!kitchenLocationId) {
            addNotification(
                "Не удалось определить кухню.",
                "warning",
            );
            return;
        }

        const roomCondition = getRoomCondition(kitchenLocationId);

        if (!roomCondition) {
            addNotification(
                "Для этой кухни ещё не настроено состояние помещения.",
                "warning",
            );
            return;
        }

        if (roomCondition.cleanDishes <= 0) {
            addNotification(
                "На кухне нет чистой посуды. Сначала нужно вымыть посуду.",
                "warning",
            );
            return;
        }
    }

    const durationMinutes = calculateCookingDuration(
        recipe.durationMinutes,
        character.needs.needs.energy,
        character.physicalFatigue,
    );

    // Заранее рассчитываем новый инвентарь.
    // Исходный инвентарь пока не изменяется.
    const updatedInventory = cookRecipe(
        character.inventory,
        recipe,
        isAtKitchen,
    );

    const initialEnergy = character.needs.needs.energy;

    changePlayerActivity("cooking");

    try {
        advancePlayerTimeBy(durationMinutes);

        const updatedCharacter = getPlayerCharacter();

        // Загрязняем помещение только после успешного приготовления.
        // Простые блюда, приготовленные вне кухни, не меняют чистоту помещений.
        if (isAtKitchen && kitchenLocationId) {
            changeRoomCleanliness(
                kitchenLocationId,
                -COOKING_CLEANLINESS_LOSS,
            );

            // После успешной готовки одна чистая единица становится грязной.
            useCleanDish(kitchenLocationId);
        }

        updatePlayerCharacter({
            ...updatedCharacter,
            inventory: updatedInventory,
        });

        const energySpent = Math.max(
            0,
            initialEnergy - updatedCharacter.needs.needs.energy,
        );

        addNotification(
            [
                `Вы приготовили: ${recipe.name}.`,
                `Затрачено времени: ${durationMinutes} мин.`,
                `Потрачено энергии: ${energySpent.toFixed(2)}.`,
            ].join(" "),
            "success",
        );
    } catch (error) {
        addNotification(
            error instanceof Error
                ? error.message
                : "Не удалось приготовить блюдо.",
            "warning",
        );
    } finally {
        finishPlayerActivity();
    }
}

/**
 * Мытьё посуды на кухне.
 *
 * За одно действие моется не более MAX_DISHES_PER_WASH единиц.
 * Продолжительность зависит от размера партии, энергии
 * и физиологической усталости персонажа.
 */
export function washDishes(): void {
    const characterLocation = getCharacterLocation("player");

    if (
        !characterLocation ||
        !isCharacterAtRoomPurpose("player", "kitchen")
    ) {
        addNotification(
            "Мыть посуду можно только на кухне.",
            "warning",
        );
        return;
    }

    const locationId = characterLocation.currentLocationId;
    const roomCondition = getRoomCondition(locationId);

    if (!roomCondition) {
        addNotification(
            "Для этой кухни ещё не настроено состояние помещения.",
            "warning",
        );
        return;
    }

    if (roomCondition.dirtyDishes <= 0) {
        addNotification(
            "Грязной посуды нет.",
            "warning",
        );
        return;
    }

    const quantityToWash = Math.min(
        roomCondition.dirtyDishes,
        MAX_DISHES_PER_WASH,
    );

    const character = getPlayerCharacter();

    const durationMinutes = calculateDishwashingDuration(
        quantityToWash,
        character.needs.needs.energy,
        character.physicalFatigue,
    );

    const initialEnergy = character.needs.needs.energy;

    changePlayerActivity("cleaning");

    try {
        // Посуда меняет состояние только после успешного продвижения времени.
        advancePlayerTimeBy(durationMinutes);

        const updatedRoomCondition = washDirtyDishes(
            locationId,
            quantityToWash,
        );

        const updatedCharacter = getPlayerCharacter();
        const energySpent = Math.max(
            0,
            initialEnergy - updatedCharacter.needs.needs.energy,
        );

        addNotification(
            [
                `Вымыта посуда: ${quantityToWash} ед.`,
                `Осталось грязной: ${updatedRoomCondition.dirtyDishes} ед.`,
                `Затрачено времени: ${durationMinutes} мин.`,
                `Потрачено энергии: ${energySpent.toFixed(2)}.`,
            ].join(" "),
            "success",
        );
    } finally {
        finishPlayerActivity();
    }
}


/**
 * Принятие душа.
 */
export function takeShower(): void {
    changePlayerActivity("standing");

    try {
        advancePlayerTimeBy(20);
    } finally {
        finishPlayerActivity();
    }

    const character = getPlayerCharacter();

    const updatedNeeds = updateNeed(
        character.needs,
        "hygiene",
        50,
    );

    updatePlayerCharacter({
        ...character,
        needs: updatedNeeds,
    });

    addNotification(
        "Вы приняли душ.",
        "success",
    );
}


/**
 * Сон.
 */
export function sleep(
    surface: SleepSurface = "bed",
): void {
    const sleepQuality = calculateSleepQuality(surface);

    changePlayerActivity("sleeping");

    try {
        advancePlayerTimeBy(
            480,
            sleepQuality.recoveryMultiplier,
            surface,
        );
    } finally {
        finishPlayerActivity();
    }

    addNotification(
        `Вы проснулись после сна. ${sleepQuality.description}`,
        "success",
    );
}


/**
 * Лечение травмы.
 */
export function treatInjury(
    injuryId: string,
    itemId: string,
): void {
    const character = getPlayerCharacter();

    try {
        const result = applyInjuryTreatment(
            character.health,
            character.inventory,
            injuryId,
            itemId,
        );

        updatePlayerCharacter({
            ...character,
            health: result.health,
            inventory: result.inventory,
        });

        advancePlayerTimeBy(15);

        addNotification(
            result.message,
            "success",
        );
    } catch (error) {
        addNotification(
            error instanceof Error
                ? error.message
                : "Не удалось обработать травму.",
            "warning",
        );
    }
}


/**
 * Лечение заболевания.
 */
export function treatIllness(
    illnessId: string,
    itemId: string,
): void {
    const character = getPlayerCharacter();

    try {
        const result = applyIllnessTreatment(
            character.health,
            character.inventory,
            illnessId,
            itemId,
        );

        updatePlayerCharacter({
            ...character,
            health: result.health,
            inventory: result.inventory,
        });

        advancePlayerTimeBy(15);

        addNotification(
            result.message,
            "success",
        );
    } catch (error) {
        addNotification(
            error instanceof Error
                ? error.message
                : "Не удалось вылечить заболевание.",
            "warning",
        );
    }
}
