
/**
 * Совместимые фрагменты реплик об усталости.
 *
 * Все варианты внутри каждой группы подходят друг к другу:
 * начало + описание состояния + завершение.
 */
const REFUSAL_OPENINGS = [
    "Нет, сегодня я уже",
    "Пожалуй, сейчас я",
    "Не думаю, что сегодня я",
    "Честно говоря, я уже",
];

const REFUSAL_STATES = [
    "слишком устала",
    "совсем выбилась из сил",
    "чувствую себя совершенно измотанной",
    "едва держусь на ногах",
];

const REFUSAL_ENDINGS = [
    "Сначала нужно немного отдохнуть.",
    "С тренировкой лучше повременить.",
    "Сейчас мне необходимо восстановиться.",
    "Не стоит сегодня перегружать себя ещё сильнее.",
];

/**
 * Возвращает случайную связную реплику героини
 * при отказе от тренировки из-за усталости.
 */
export function getTrainingFatigueRefusalLine(): string {
    const opening = pickRandom(REFUSAL_OPENINGS);
    const state = pickRandom(REFUSAL_STATES);
    const ending = pickRandom(REFUSAL_ENDINGS);

    return `${opening} ${state}. ${ending}`;
}

function pickRandom<T>(items: readonly T[]): T {
    const index = Math.floor(Math.random() * items.length);

    return items[index];
}
