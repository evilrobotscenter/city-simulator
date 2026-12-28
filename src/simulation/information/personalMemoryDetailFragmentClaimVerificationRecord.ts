import type { InformationClaim } from "./informationClaim";
import type { InformationVerification } from "./informationVerification";
import type { PersonalMemoryDetailFragmentReconstructionRecord } from "./personalMemoryDetailFragmentReconstructionRecord";
import type { PersonalMemoryDetailFragmentDistortionRecord } from "./personalMemoryDetailFragmentDistortionRecord";

/** Точная субъективная версия фрагмента, к которой относится проверка. */
export type PersonalMemoryDetailFragmentClaimVersion =
    | {
        versionType: "reconstruction";
        versionId: string;
        reconstruction: PersonalMemoryDetailFragmentReconstructionRecord;
    }
    | {
        versionType: "distortion";
        versionId: string;
        distortion: PersonalMemoryDetailFragmentDistortionRecord;
    };

/**
 * Связь между конкретной версией воспоминания, проверяемым утверждением
 * и результатом проверки этого утверждения.
 *
 * Запись не объявляет всё воспоминание истинным или ложным: проверка
 * относится только к указанному утверждению и версии фрагмента.
 */
export interface PersonalMemoryDetailFragmentClaimVerificationRecord {
    id: string;
    versionType: PersonalMemoryDetailFragmentClaimVersion["versionType"];
    versionId: string;
    reconstructionRecordId: string;
    fragmentId: string;
    detailId: string;
    memoryId: string;
    characterId: string;
    claimId: string;
    verificationId: string;
    linkedAtMinute: number;
}

export interface CreatePersonalMemoryDetailFragmentClaimVerificationRecordInput {
    id: string;
    linkedAtMinute: number;
}

/**
 * Привязывает существующий результат проверки утверждения к одной точной
 * версии реконструированного или искажённого фрагмента.
 *
 * Истинность утверждения, уверенность NPC и содержание воспоминания
 * остаются независимыми. Функция не меняет ни одну из исходных записей.
 */
export function createPersonalMemoryDetailFragmentClaimVerificationRecord(
    version: PersonalMemoryDetailFragmentClaimVersion,
    claim: InformationClaim,
    verification: InformationVerification,
    input: CreatePersonalMemoryDetailFragmentClaimVerificationRecordInput,
): PersonalMemoryDetailFragmentClaimVerificationRecord {
    if (!version || typeof version !== "object") {
        throw new Error("Не указана версия фрагмента для привязки проверки.");
    }

    let reconstructionRecordId: string;
    let fragmentId: string;
    let detailId: string;
    let memoryId: string;
    let characterId: string;
    let versionId: string;

    if (version.versionType === "reconstruction") {
        const reconstruction = version.reconstruction;
        if (
            !reconstruction ||
            typeof reconstruction !== "object" ||
            typeof reconstruction.id !== "string" ||
            !reconstruction.id.trim() ||
            typeof reconstruction.fragmentRecallRecordId !== "string" ||
            !reconstruction.fragmentRecallRecordId.trim() ||
            typeof reconstruction.fragmentId !== "string" ||
            !reconstruction.fragmentId.trim() ||
            typeof reconstruction.detailId !== "string" ||
            !reconstruction.detailId.trim() ||
            typeof reconstruction.memoryId !== "string" ||
            !reconstruction.memoryId.trim() ||
            typeof reconstruction.characterId !== "string" ||
            !reconstruction.characterId.trim() ||
            typeof reconstruction.reconstructedContent !== "string" ||
            !reconstruction.reconstructedContent.trim() ||
            !Number.isInteger(reconstruction.reconstructedAtMinute) ||
            reconstruction.reconstructedAtMinute < 0 ||
            version.versionId !== reconstruction.id
        ) {
            throw new Error("Версия реконструкции содержит некорректные данные или ID не совпадает.");
        }
        reconstructionRecordId = reconstruction.id;
        fragmentId = reconstruction.fragmentId;
        detailId = reconstruction.detailId;
        memoryId = reconstruction.memoryId;
        characterId = reconstruction.characterId;
        versionId = reconstruction.id;
    } else if (version.versionType === "distortion") {
        const distortion = version.distortion;
        if (
            !distortion ||
            typeof distortion !== "object" ||
            typeof distortion.id !== "string" ||
            !distortion.id.trim() ||
            typeof distortion.reconstructionRecordId !== "string" ||
            !distortion.reconstructionRecordId.trim() ||
            typeof distortion.fragmentId !== "string" ||
            !distortion.fragmentId.trim() ||
            typeof distortion.detailId !== "string" ||
            !distortion.detailId.trim() ||
            typeof distortion.memoryId !== "string" ||
            !distortion.memoryId.trim() ||
            typeof distortion.characterId !== "string" ||
            !distortion.characterId.trim() ||
            typeof distortion.distortedContent !== "string" ||
            !distortion.distortedContent.trim() ||
            !Number.isInteger(distortion.distortedAtMinute) ||
            distortion.distortedAtMinute < 0 ||
            version.versionId !== distortion.id
        ) {
            throw new Error("Версия искажения содержит некорректные данные или ID не совпадает.");
        }
        reconstructionRecordId = distortion.reconstructionRecordId;
        fragmentId = distortion.fragmentId;
        detailId = distortion.detailId;
        memoryId = distortion.memoryId;
        characterId = distortion.characterId;
        versionId = distortion.id;
    } else {
        throw new Error("Указан неизвестный тип версии воспоминания.");
    }

    if (
        !claim ||
        typeof claim !== "object" ||
        typeof claim.id !== "string" ||
        !claim.id.trim() ||
        typeof claim.statement !== "string" ||
        !claim.statement.trim() ||
        !["undetermined", "true", "false"].includes(claim.truthStatus) ||
        !Number.isInteger(claim.createdAtMinute) ||
        !Number.isInteger(claim.updatedAtMinute) ||
        claim.createdAtMinute < 0 ||
        claim.updatedAtMinute < claim.createdAtMinute
    ) {
        throw new Error("Проверяемое утверждение содержит некорректные данные.");
    }
    if (
        !verification ||
        typeof verification !== "object" ||
        typeof verification.id !== "string" ||
        !verification.id.trim() ||
        verification.claimId !== claim.id ||
        typeof verification.verifierCharacterId !== "string" ||
        !verification.verifierCharacterId.trim() ||
        !["direct_observation", "independent_source", "document_review", "expert_consultation", "practical_check", "other"].includes(verification.method) ||
        !["supported", "contradicted", "inconclusive"].includes(verification.outcome) ||
        !Array.isArray(verification.evidenceProvenanceIds) ||
        !Number.isInteger(verification.verifiedAtMinute) ||
        verification.verifiedAtMinute < claim.createdAtMinute
    ) {
        throw new Error("Результат проверки не относится к указанному утверждению или содержит некорректные данные.");
    }
    if (
        !input ||
        typeof input !== "object" ||
        typeof input.id !== "string" ||
        !input.id.trim()
    ) {
        throw new Error("У связи проверки с версией воспоминания должен быть непустой ID.");
    }
    if (
        !Number.isInteger(input.linkedAtMinute) ||
        input.linkedAtMinute < verification.verifiedAtMinute
    ) {
        throw new Error("Связь с результатом проверки не может быть создана раньше самой проверки.");
    }
    if (input.id.trim() === versionId || input.id.trim() === claim.id || input.id.trim() === verification.id) {
        throw new Error("ID связи должен отличаться от ID версии, утверждения и проверки.");
    }

    return {
        id: input.id.trim(),
        versionType: version.versionType,
        versionId,
        reconstructionRecordId,
        fragmentId,
        detailId,
        memoryId,
        characterId,
        claimId: claim.id.trim(),
        verificationId: verification.id.trim(),
        linkedAtMinute: input.linkedAtMinute,
    };
}
