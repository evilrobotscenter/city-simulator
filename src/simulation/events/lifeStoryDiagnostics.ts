import {
    inspectLifeStoryIntegrity,
    formatLifeStoryIntegrityReport,
    type LifeStoryIntegrityReport,
} from "./lifeStoryIntegrity";
import {
    inspectLifeStoryQuality,
    formatLifeStoryQualityReport,
    type LifeStoryQualityReport,
} from "./lifeStoryQuality";
import {
    inspectLifeStoryCompleteness,
    formatLifeStoryCompletenessReport,
    type LifeStoryCompletenessReport,
} from "./lifeStoryCompleteness";

export interface LifeStoryDiagnosticsSummary {
    integrityErrors: number;
    integrityWarnings: number;
    qualityWarnings: number;
    completenessWarnings: number;
    totalIssues: number;
    isIntegrityValid: boolean;
    hasWarnings: boolean;
}

export interface LifeStoryDiagnosticsReport {
    integrity: LifeStoryIntegrityReport;
    quality: LifeStoryQualityReport;
    completeness: LifeStoryCompletenessReport;
    summary: LifeStoryDiagnosticsSummary;
}

/** Запускает все read-only проверки; разные типы замечаний остаются раздельными. */
export function inspectLifeStoryDiagnostics(): LifeStoryDiagnosticsReport {
    const integrity = inspectLifeStoryIntegrity();
    const quality = inspectLifeStoryQuality();
    const completeness = inspectLifeStoryCompleteness();

    const integrityErrors = integrity.issues.filter((issue) => issue.severity === "error").length;
    const integrityWarnings = integrity.issues.filter((issue) => issue.severity === "warning").length;
    const qualityWarnings = quality.issues.length;
    const completenessWarnings = completeness.issues.length;

    return {
        integrity,
        quality,
        completeness,
        summary: {
            integrityErrors,
            integrityWarnings,
            qualityWarnings,
            completenessWarnings,
            totalIssues: integrityErrors + integrityWarnings + qualityWarnings + completenessWarnings,
            isIntegrityValid: integrity.isValid,
            hasWarnings: integrityWarnings + qualityWarnings + completenessWarnings > 0,
        },
    };
}

/** Формирует единый текст из уже рассчитанных вложенных отчётов. */
export function formatLifeStoryDiagnosticsReport(report: LifeStoryDiagnosticsReport): string {
    const { summary } = report;
    return [
        "========================================",
        " ЕДИНАЯ ДИАГНОСТИКА ЖИЗНЕННЫХ ИСТОРИЙ",
        "========================================",
        "",
        "=== СВОДКА ===",
        `Ошибки целостности: ${summary.integrityErrors}`,
        `Предупреждения целостности: ${summary.integrityWarnings}`,
        `Предупреждения качества: ${summary.qualityWarnings}`,
        `Предупреждения полноты: ${summary.completenessWarnings}`,
        `Всего замечаний: ${summary.totalIssues}`,
        `Целостность: ${summary.isIntegrityValid ? "OK" : "ОШИБКИ"}`,
        `Есть предупреждения: ${summary.hasWarnings ? "да" : "нет"}`,
        "",
        formatLifeStoryIntegrityReport(report.integrity),
        "",
        formatLifeStoryQualityReport(report.quality),
        "",
        formatLifeStoryCompletenessReport(report.completeness),
    ].join("\n");
}
