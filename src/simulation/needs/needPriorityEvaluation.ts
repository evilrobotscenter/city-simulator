import type { NeedContextFactors, NeedContextProfile } from "./needContext";
import { getNeedContextFactors } from "./needContext";
import type { IndividualNeedsProfile } from "./individualNeedsProfile";
import type { NeedSatisfactionProfile } from "./needSatisfactionState";
import {
    evaluateNeedDrives,
    type EvaluatedNeedDrive,
} from "./needDriveEvaluation";
import { calculateNeedPriority } from "./needPriority";

export interface EvaluatedNeedPriority extends EvaluatedNeedDrive {
    /** Контекст, использованный при расчёте практического приоритета. */
    context: NeedContextFactors;

    /** Итоговый практический приоритет: мотивационное давление с учётом контекста. */
    priority: number;
}

/**
 * Рассчитывает практические приоритеты всех включённых потребностей персонажа.
 *
 * Сначала определяется мотивационное давление, затем оно корректируется
 * контекстными факторами конкретной потребности. Результат сортируется
 * по убыванию практического приоритета; при равенстве сохраняется
 * исходный порядок каталога.
 *
 * Функция ничего не изменяет и пока не запускает действия NPC.
 */
export function evaluateNeedPriorities(
    satisfactionProfile: NeedSatisfactionProfile,
    individualProfile: IndividualNeedsProfile,
    contextProfile: NeedContextProfile,
): EvaluatedNeedPriority[] {
    if (
        !contextProfile.characterId.trim() ||
        contextProfile.characterId !== satisfactionProfile.characterId
    ) {
        throw new Error(
            "Контекстный профиль должен принадлежать тому же персонажу, что и остальные профили.",
        );
    }

    const evaluatedDrives = evaluateNeedDrives(
        satisfactionProfile,
        individualProfile,
    );

    const results: EvaluatedNeedPriority[] = evaluatedDrives.map((item) => {
        const context = getNeedContextFactors(contextProfile, item.needId);

        if (!context) {
            throw new Error(
                `В контекстном профиле отсутствуют факторы потребности "${item.needId}".`,
            );
        }

        return {
            ...item,
            context: { ...context },
            priority: calculateNeedPriority(item.drive, context),
        };
    });

    return results.sort((a, b) => b.priority - a.priority);
}
