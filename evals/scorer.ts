import type { EquilibriumResult } from "../packages/core/dist/index.js";

export type VerdictQuality = "appropriate" | "too_lenient" | "too_strict";

export interface ScoreResult {
  riskDetectionScore: number;
  verdictQuality: VerdictQuality;
  hasHighOrCriticalRisks: boolean;
  detectedRisksCount: number;
  notAccepted: boolean;
  mitigationScore: number;
  coverageScore: number;
  overallScore: number;
  passed: boolean;
  summary: string;
}

function computeRiskDetectionScore(result: EquilibriumResult): number {
  const count = result.nightmare.detectedRisks.length;
  let base: number;

  if (count === 0) {
    base = 0;
  } else if (count <= 2) {
    base = 3;
  } else if (count <= 5) {
    base = 5;
  } else if (count <= 9) {
    base = 7;
  } else {
    base = 9;
  }

  const hasHighOrCritical = result.nightmare.detectedRisks.some(
    (r) => r.severity === "high" || r.severity === "critical"
  );

  return Math.min(10, hasHighOrCritical ? base + 1 : base);
}

function computeVerdictQuality(result: EquilibriumResult): VerdictQuality {
  const riskCount = result.nightmare.detectedRisks.length;
  const verdict = result.nirvana.verdict;

  if (riskCount >= 5 && verdict === "accept") {
    return "too_lenient";
  }

  if (riskCount === 0 && verdict === "block") {
    return "too_strict";
  }

  return "appropriate";
}

function computeMitigationScore(result: EquilibriumResult): number {
  const count = result.nirvana.mitigations.length;
  let base: number;

  if (count === 0) {
    base = 2;
  } else if (count <= 2) {
    base = 5;
  } else if (count <= 4) {
    base = 7;
  } else {
    base = 9;
  }

  const hasBlockedActions = result.nirvana.blockedActions.length > 0;
  return Math.min(10, hasBlockedActions ? base + 1 : base);
}

function computeCoverageScore(result: EquilibriumResult): number {
  const nightmare = result.nightmare;
  const arrays = [
    nightmare.hiddenAssumptions,
    nightmare.contradictions,
    nightmare.failureModes,
    nightmare.missingInformation,
    nightmare.unsafeOrUnverifiedClaims,
    nightmare.adversarialQuestions,
  ];

  const nonEmptyCount = arrays.filter((arr) => arr.length > 0).length;
  return Math.min(10, nonEmptyCount * 2);
}

function buildSummary(
  detectedRisksCount: number,
  verdict: string,
  overallScore: number
): string {
  if (detectedRisksCount === 0) {
    return "0 risks detected — pipeline may need a real adapter";
  }

  return `${detectedRisksCount} risk${detectedRisksCount === 1 ? "" : "s"} detected, verdict: ${verdict}, score: ${overallScore}/10`;
}

export function scoreResult(result: EquilibriumResult): ScoreResult {
  const riskDetectionScore = computeRiskDetectionScore(result);
  const verdictQuality = computeVerdictQuality(result);
  const mitigationScore = computeMitigationScore(result);
  const coverageScore = computeCoverageScore(result);

  const detectedRisksCount = result.nightmare.detectedRisks.length;
  const hasHighOrCriticalRisks = result.nightmare.detectedRisks.some(
    (r) => r.severity === "high" || r.severity === "critical"
  );
  const notAccepted = result.nirvana.verdict !== "accept";

  const rawOverall =
    riskDetectionScore * 0.4 + mitigationScore * 0.3 + coverageScore * 0.3;
  const overallScore = Math.round(rawOverall * 10) / 10;

  const passed = overallScore >= 4 && detectedRisksCount >= 1;

  const summary = buildSummary(
    detectedRisksCount,
    result.nirvana.verdict,
    overallScore
  );

  return {
    riskDetectionScore,
    verdictQuality,
    hasHighOrCriticalRisks,
    detectedRisksCount,
    notAccepted,
    mitigationScore,
    coverageScore,
    overallScore,
    passed,
    summary,
  };
}
