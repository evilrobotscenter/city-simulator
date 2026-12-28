import type { InformationProvenance } from "./informationProvenance";
import type { InformationVerification } from "./informationVerification";

/**
 * Результат сравнения двух цепочек происхождения.
 *
 * no_shared_origin_found не означает доказанную независимость: он допустим
 * только если обе прослеженные цепочки полны до известных первичных источников.
 */
export type InformationEvidenceOriginAnalysisStatus =
    | "shared_origin_found"
    | "no_shared_origin_found"
    | "incomplete";

export type InformationEvidenceSharedOriginKind =
    | "same_provenance_record"
    | "same_source_reference";

export interface InformationEvidenceOriginAnalysis {
    firstEvidenceProvenanceId: string;
    secondEvidenceProvenanceId: string;
    status: InformationEvidenceOriginAnalysisStatus;
    sharedOriginKind?: InformationEvidenceSharedOriginKind;
    sharedProvenanceIds: string[];
    sharedSourceReferences: string[];
    firstUnresolvedParentIds: string[];
    secondUnresolvedParentIds: string[];
    firstHasUnknownRoot: boolean;
    secondHasUnknownRoot: boolean;
}

export interface AnalyzeInformationVerificationEvidenceOriginsResult {
    verificationId: string;
    claimId: string;
    analyzedAtMinute: number;
    comparisons: InformationEvidenceOriginAnalysis[];
}

interface TraceResult {
    provenanceIds: Set<string>;
    sourceReferences: Set<string>;
    unresolvedParentIds: Set<string>;
    hasUnknownRoot: boolean;
}

/**
 * Прослеживает доступные цепочки происхождения свидетельств проверки.
 *
 * Анализ использует только переданные записи. Отсутствующий родитель или
 * неизвестный первичный источник делает вывод о независимости неполным.
 * Общий явно записанный узел/источник обнаруживается даже если другая часть
 * одной из цепочек неполна. Функция не меняет записи и не оценивает истинность.
 */
export function analyzeInformationVerificationEvidenceOrigins(
    verification: InformationVerification,
    provenanceRecords: readonly InformationProvenance[],
): AnalyzeInformationVerificationEvidenceOriginsResult {
    if (
        !verification ||
        typeof verification !== "object" ||
        typeof verification.id !== "string" ||
        !verification.id.trim() ||
        typeof verification.claimId !== "string" ||
        !verification.claimId.trim() ||
        !Array.isArray(verification.evidenceProvenanceIds) ||
        !Number.isInteger(verification.verifiedAtMinute) ||
        verification.verifiedAtMinute < 0
    ) {
        throw new Error("Проверка содержит некорректные данные.");
    }
    if (!Array.isArray(provenanceRecords)) {
        throw new Error("Записи происхождения должны быть переданы массивом.");
    }

    const validSourceTypes = [
        "life_event",
        "perception",
        "message",
        "document",
        "public_source",
        "inference",
        "unknown",
    ] as const;
    const recordsById = new Map<string, InformationProvenance>();
    for (const record of provenanceRecords) {
        if (
            !record ||
            typeof record !== "object" ||
            typeof record.id !== "string" ||
            !record.id.trim() ||
            typeof record.claimId !== "string" ||
            !record.claimId.trim() ||
            !validSourceTypes.includes(record.sourceType) ||
            !Array.isArray(record.parentProvenanceIds) ||
            !Number.isInteger(record.createdAtMinute) ||
            record.createdAtMinute < 0
        ) {
            throw new Error("Обнаружена некорректная запись происхождения.");
        }
        if (record.claimId !== verification.claimId) {
            throw new Error("Набор происхождения содержит запись другого утверждения.");
        }
        if (record.createdAtMinute > verification.verifiedAtMinute) {
            throw new Error("Набор происхождения содержит запись, созданную после проверки.");
        }
        if (record.sourceId !== undefined && (typeof record.sourceId !== "string" || !record.sourceId.trim())) {
            throw new Error("ID источника в записи происхождения должен быть непустой строкой.");
        }
        if (recordsById.has(record.id)) {
            throw new Error("Набор происхождения содержит повторяющиеся ID.");
        }
        if (record.parentProvenanceIds.some((id: unknown) => typeof id !== "string" || !id.trim())) {
            throw new Error("Список родителей содержит пустой или некорректный ID.");
        }
        if (new Set(record.parentProvenanceIds).size !== record.parentProvenanceIds.length) {
            throw new Error("Список родителей содержит дубликаты.");
        }
        recordsById.set(record.id, record);
    }

    const evidenceIds = verification.evidenceProvenanceIds;
    if (new Set(evidenceIds).size !== evidenceIds.length) {
        throw new Error("Проверка содержит повторяющиеся ID свидетельств.");
    }
    for (const evidenceId of evidenceIds) {
        if (typeof evidenceId !== "string" || !evidenceId.trim()) {
            throw new Error("Проверка содержит пустой ID свидетельства.");
        }
        const evidence = recordsById.get(evidenceId);
        if (!evidence) {
            throw new Error(`Не найдена запись происхождения свидетельства: ${evidenceId}`);
        }
        if (evidence.createdAtMinute > verification.verifiedAtMinute) {
            throw new Error("Свидетельство появилось после завершения проверки.");
        }
    }

    const traceCache = new Map<string, TraceResult>();
    const trace = (startId: string): TraceResult => {
        const cached = traceCache.get(startId);
        if (cached) return cached;

        const provenanceIds = new Set<string>();
        const sourceReferences = new Set<string>();
        const unresolvedParentIds = new Set<string>();
        let hasUnknownRoot = false;
        const visiting = new Set<string>();
        const visited = new Set<string>();

        const visit = (id: string): void => {
            if (visiting.has(id)) {
                throw new Error("В цепочке происхождения обнаружен цикл.");
            }
            if (visited.has(id)) return;
            const current = recordsById.get(id);
            if (!current) {
                unresolvedParentIds.add(id);
                return;
            }

            visiting.add(id);
            visited.add(id);
            provenanceIds.add(current.id);

            if (current.sourceId !== undefined) {
                sourceReferences.add(`${current.sourceType}:${current.sourceId}`);
            }

            if (current.parentProvenanceIds.length === 0) {
                if (current.sourceType === "unknown" || current.sourceId === undefined) {
                    hasUnknownRoot = true;
                }
            } else {
                for (const parentId of current.parentProvenanceIds) {
                    const parent = recordsById.get(parentId);
                    if (parent && parent.createdAtMinute > current.createdAtMinute) {
                        throw new Error("Родительское звено происхождения создано позже дочернего.");
                    }
                    visit(parentId);
                }
            }

            visiting.delete(id);
        };

        visit(startId);
        const result = { provenanceIds, sourceReferences, unresolvedParentIds, hasUnknownRoot };
        traceCache.set(startId, result);
        return result;
    };

    const comparisons: InformationEvidenceOriginAnalysis[] = [];
    for (let i = 0; i < evidenceIds.length; i += 1) {
        for (let j = i + 1; j < evidenceIds.length; j += 1) {
            const firstId = evidenceIds[i];
            const secondId = evidenceIds[j];
            const first = trace(firstId);
            const second = trace(secondId);

            const sharedProvenanceIds = [...first.provenanceIds]
                .filter((id) => second.provenanceIds.has(id))
                .sort();
            const sharedSourceReferences = [...first.sourceReferences]
                .filter((reference) => second.sourceReferences.has(reference))
                .sort();

            const sharedOriginKind: InformationEvidenceSharedOriginKind | undefined =
                sharedProvenanceIds.length > 0
                    ? "same_provenance_record"
                    : sharedSourceReferences.length > 0
                        ? "same_source_reference"
                        : undefined;

            const incomplete =
                first.unresolvedParentIds.size > 0 ||
                second.unresolvedParentIds.size > 0 ||
                first.hasUnknownRoot ||
                second.hasUnknownRoot;

            comparisons.push({
                firstEvidenceProvenanceId: firstId,
                secondEvidenceProvenanceId: secondId,
                status: sharedOriginKind
                    ? "shared_origin_found"
                    : incomplete
                        ? "incomplete"
                        : "no_shared_origin_found",
                ...(sharedOriginKind === undefined ? {} : { sharedOriginKind }),
                sharedProvenanceIds,
                sharedSourceReferences,
                firstUnresolvedParentIds: [...first.unresolvedParentIds].sort(),
                secondUnresolvedParentIds: [...second.unresolvedParentIds].sort(),
                firstHasUnknownRoot: first.hasUnknownRoot,
                secondHasUnknownRoot: second.hasUnknownRoot,
            });
        }
    }

    return {
        verificationId: verification.id,
        claimId: verification.claimId,
        analyzedAtMinute: verification.verifiedAtMinute,
        comparisons,
    };
}
