
import type {
    BodyComposition,
    BodyCondition,
} from "./bodyTypes";

export function calculateBodyCondition(
    body: BodyComposition,
): BodyCondition {
    if (
        body.heightCm <= 0 ||
        body.weightKg <= 0 ||
        body.fatMassKg < 0 ||
        body.muscleMassKg < 0 ||
        body.fatMassKg + body.muscleMassKg > body.weightKg
    ) {
        throw new Error(
            "Некорректные показатели состава тела.",
        );
    }

    const heightM = body.heightCm / 100;

    const bmi = body.weightKg / (heightM * heightM);

    const bodyFatPercentage =
        (body.fatMassKg / body.weightKg) * 100;

    const leanMassKg =
        body.weightKg - body.fatMassKg;

    return {
        bmi: Math.round(bmi * 10) / 10,
        bodyFatPercentage:
            Math.round(bodyFatPercentage * 10) / 10,
        leanMassKg:
            Math.round(leanMassKg * 10) / 10,
    };
}
