import type { NeedContextFactors } from "./needContext";

/**
 * Веса контекстных факторов при расчёте практического приоритета.
 *
 * Срочность важнее доступности, а доступность важнее удачности момента.
 * Сумма весов равна 1.
 */
export const NEED_CONTEXT_WEIGHTS = {
    urgency: 0.5,
    availability: 0.3,
    opportunity: 0.2,
} as const;

/**
 * Рассчитывает практический приоритет удовлетворения потребности.
 *
 * В отличие от мотивационного давления, результат учитывает обстоятельства.
 * Контекстный коэффициент находится в диапазоне 0.5–1.5:
 * нейтральные значения (50/50/50) не меняют базовое давление,
 * неблагоприятный контекст снижает приоритет, благоприятный — повышает.
 *
 * Даже при нулевой доступности приоритет не обнуляется:
 * потребность остаётся значимой, а ИИ может искать альтернативный способ.
 */
export function calculateNeedPriority(
    drive: number,
    context: NeedContextFactors,
): number {
    if (
        typeof drive !== "number" ||
        !Number.isFinite(drive) ||
        drive < 0 ||
        drive > 100
    ) {
        throw new Error(
            "Мотивационное давление должно быть числом от 0 до 100.",
        );
    }

    for (const field of [
        "urgency",
        "availability",
        "opportunity",
    ] as const) {
        const value = context[field];

        if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error(
                `Контекстный фактор "${field}" должен быть числом от 0 до 100.`,
            );
        }
    }

    const contextScore =
        context.urgency * NEED_CONTEXT_WEIGHTS.urgency +
        context.availability * NEED_CONTEXT_WEIGHTS.availability +
        context.opportunity * NEED_CONTEXT_WEIGHTS.opportunity;

    const contextMultiplier = 0.5 + contextScore / 100;
    const priority = drive * contextMultiplier;

    return Math.max(0, Math.min(100, priority));
}
