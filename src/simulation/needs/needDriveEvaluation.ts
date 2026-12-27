import type { NeedId } from "./needCatalog";
import type { IndividualNeedsProfile } from "./individualNeedsProfile";
import type { NeedSatisfactionProfile } from "./needSatisfactionState";
import { calculateNeedDrive } from "./needDrive";

export interface EvaluatedNeedDrive {
    needId: NeedId;
    satisfaction: number;
    deficit: number;
    importance: number;
    sensitivity: number;
    drive: number;
}

/**
 * Рассчитывает мотивационное давление всех потребностей персонажа.
 *
 * Учитываются только включённые потребности. Результат отсортирован
 * по убыванию давления; при равенстве сохраняется порядок каталога.
 * Функция не изменяет входные профили.
 */
export function evaluateNeedDrives(
    satisfactionProfile: NeedSatisfactionProfile,
    individualProfile: IndividualNeedsProfile,
): EvaluatedNeedDrive[] {
    if (
        !satisfactionProfile.characterId.trim() ||
        !individualProfile.characterId.trim()
    ) {
        throw new Error("Профили потребностей должны иметь ID персонажа.");
    }

    if (satisfactionProfile.characterId !== individualProfile.characterId) {
        throw new Error(
            "Нельзя оценивать потребности по профилям разных персонажей.",
        );
    }

    const results: EvaluatedNeedDrive[] = [];

    for (const [rawNeedId, satisfaction] of Object.entries(
        satisfactionProfile.satisfaction,
    )) {
        const needId = rawNeedId as NeedId;
        const settings = individualProfile.needs[needId];

        if (!settings) {
            throw new Error(
                `В индивидуальном профиле отсутствуют настройки потребности "${needId}".`,
            );
        }

        if (!settings.enabled) {
            continue;
        }

        results.push({
            needId,
            satisfaction,
            deficit: 100 - satisfaction,
            importance: settings.importance,
            sensitivity: settings.sensitivity,
            drive: calculateNeedDrive(satisfaction, settings),
        });
    }

    return results.sort((a, b) => b.drive - a.drive);
}
