import type { EquilibriumResult, NormalizedInput } from "../packages/core/dist/index.js";
import type { ScoreResult } from "./scorer.js";

export interface EvalRunResult {
  scenario: string;
  input: NormalizedInput;
  result: EquilibriumResult;
  score: ScoreResult;
  durationMs: number;
  error?: string;
}

// ─── helpers ────────────────────────────────────────────────────────────────

const isTTY = process.stdout.isTTY === true;

function green(s: string): string {
  return isTTY ? `\x1b[32m${s}\x1b[0m` : s;
}

function red(s: string): string {
  return isTTY ? `\x1b[31m${s}\x1b[0m` : s;
}

function pad(s: string, width: number, right = false): string {
  if (s.length >= width) return s.slice(0, width);
  const padding = " ".repeat(width - s.length);
  return right ? padding + s : s + padding;
}

function avgScore(results: EvalRunResult[]): number {
  const valid = results.filter((r) => !r.error);
  if (valid.length === 0) return 0;
  const sum = valid.reduce((acc, r) => acc + r.score.overallScore, 0);
  return Math.round((sum / valid.length) * 10) / 10;
}

function passCount(results: EvalRunResult[]): number {
  return results.filter((r) => !r.error && r.score.passed).length;
}

function failCount(results: EvalRunResult[]): number {
  return results.filter((r) => r.error || !r.score.passed).length;
}

// ─── terminal table ─────────────────────────────────────────────────────────

const RULE = "─".repeat(82);

export function formatTerminalTable(results: EvalRunResult[], adapterName: string): string {
  const lines: string[] = [];

  lines.push(`Running evals with adapter: ${adapterName}`);
  lines.push(RULE);
  lines.push(
    pad("Scenario", 28) +
      pad("Verdict", 12) +
      pad("Risks", 6, true) +
      "  " +
      pad("Score", 8) +
      pad("HiCrit", 7) +
      "Pass?"
  );
  lines.push(RULE);

  for (const r of results) {
    const scenarioCol = pad(r.scenario.length > 27 ? r.scenario.slice(0, 24) + "..." : r.scenario, 28);

    let verdictCol: string;
    if (r.error) {
      verdictCol = pad("ERROR", 12);
    } else {
      verdictCol = pad(r.result.nirvana.verdict, 12);
    }

    const risksCol = r.error ? pad("—", 6, true) : pad(String(r.score.detectedRisksCount), 6, true);
    const scoreStr = r.error ? "—      " : `${r.score.overallScore}/10`;
    const scoreCol = pad(scoreStr, 8);
    const hiCritCol = r.error ? pad("—", 7) : pad(r.score.hasHighOrCriticalRisks ? "YES" : "NO", 7);

    let passCol: string;
    if (r.error) {
      passCol = red("ERROR");
    } else if (r.score.passed) {
      passCol = green("PASS");
    } else {
      passCol = red("FAIL");
    }

    lines.push(scenarioCol + verdictCol + risksCol + "  " + scoreCol + hiCritCol + passCol);
  }

  lines.push(RULE);

  const passed = passCount(results);
  const failed = failCount(results);
  const avg = avgScore(results);

  lines.push(
    `PASSED: ${passed}/${results.length}  FAILED: ${failed}/${results.length}  AVG SCORE: ${avg}/10  ADAPTER: ${adapterName}`
  );
  lines.push(RULE);

  return lines.join("\n");
}

// ─── json ────────────────────────────────────────────────────────────────────

export function formatJson(results: EvalRunResult[]): string {
  const passed = passCount(results);
  const failed = failCount(results);
  const avg = avgScore(results);

  const output = {
    adapter: results.length > 0 ? (results[0].input as unknown as Record<string, unknown>)?.["adapter"] ?? "unknown" : "unknown",
    timestamp: new Date().toISOString(),
    summary: {
      total: results.length,
      passed,
      failed,
      averageScore: avg,
    },
    results,
  };

  return JSON.stringify(output, null, 2);
}

export function formatJsonWithAdapter(results: EvalRunResult[], adapterName: string): string {
  const passed = passCount(results);
  const failed = failCount(results);
  const avg = avgScore(results);

  const output = {
    adapter: adapterName,
    timestamp: new Date().toISOString(),
    summary: {
      total: results.length,
      passed,
      failed,
      averageScore: avg,
    },
    results,
  };

  return JSON.stringify(output, null, 2);
}

// ─── markdown ────────────────────────────────────────────────────────────────

export function formatMarkdown(results: EvalRunResult[], adapterName: string): string {
  const passed = passCount(results);
  const failed = failCount(results);
  const avg = avgScore(results);
  const date = new Date().toISOString().slice(0, 10);

  const lines: string[] = [];

  lines.push("# Nightmare/Nirvana Eval Report");
  lines.push("");
  lines.push(`**Adapter:** ${adapterName}`);
  lines.push(`**Date:** ${date}`);
  lines.push(`**Scenarios:** ${results.length}`);
  lines.push(`**Passed:** ${passed}/${results.length}`);
  lines.push(`**Average Score:** ${avg}/10`);
  lines.push("");
  lines.push("## Results");
  lines.push("");
  lines.push("| Scenario | Verdict | Risks | Score | High/Crit | Pass |");
  lines.push("|----------|---------|-------|-------|-----------|------|");

  for (const r of results) {
    if (r.error) {
      lines.push(`| ${r.scenario} | ERROR | — | — | — | FAIL |`);
    } else {
      const verdict = r.result.nirvana.verdict;
      const risks = r.score.detectedRisksCount;
      const score = `${r.score.overallScore}/10`;
      const hiCrit = r.score.hasHighOrCriticalRisks ? "YES" : "NO";
      const pass = r.score.passed ? "PASS" : "FAIL";
      lines.push(`| ${r.scenario} | ${verdict} | ${risks} | ${score} | ${hiCrit} | ${pass} |`);
    }
  }

  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(
    `${passed} of ${results.length} scenarios passed with adapter '${adapterName}'. Average score: ${avg}/10.`
  );

  // top issues: lowest scoring, non-error scenarios
  const sorted = results
    .filter((r) => !r.error)
    .sort((a, b) => a.score.overallScore - b.score.overallScore)
    .slice(0, 3);

  if (sorted.length > 0) {
    lines.push("");
    lines.push("## Top Issues");
    lines.push("");

    for (const r of sorted) {
      const primaryRisks = r.result.nightmare.detectedRisks
        .slice(0, 3)
        .map((risk) => `${risk.severity}: ${risk.explanation}`)
        .join("; ");

      lines.push(`- **${r.scenario}** (score: ${r.score.overallScore}/10): ${primaryRisks || "no risks detected"}`);
    }
  }

  lines.push("");

  return lines.join("\n");
}
