
import type {
    BodyComposition,
} from "./bodyTypes";

export function calculateBasalMetabolicRate(
    age: number,
    body: BodyComposition,
): number {
    const bmr =
        10 * body.weightKg +
        6.25 * body.heightCm -
        5 * age -
        161;

    return Math.round(bmr);
}
