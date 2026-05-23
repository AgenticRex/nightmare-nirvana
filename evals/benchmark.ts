#!/usr/bin/env node
/**
 * Benchmark runner for nightmare-nirvana: compares the same scenarios across
 * multiple adapter configurations and produces a side-by-side summary.
 *
 * CLI usage:
 *   npx tsx evals/benchmark.ts --adapters mock,openai,anthropic
 *   npx tsx evals/benchmark.ts --adapters mock --scenarios evals/scenarios
 *   npx tsx evals/benchmark.ts --adapters anthropic --report markdown --output evals/reports/anthropic-benchmark.md
 */

import { readdir, readFile, writeFile, mkdir } from "fs/promises";
import { resolve, dirname, basename } from "path";
import { fileURLToPath } from "url";

import {
  runEquilibrium,
  MockAdapter,
  OpenAIAdapter,
  AnthropicAdapter,
  LocalAdapter,
  NormalizedInputSchema,
  type EquilibriumResult,
  type NormalizedInput,
} from "../packages/core/dist/index.js";

import { type ScoreResult, scoreResult } from "./scorer.js";
import { type EvalRunResult } from "./reporter.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AdapterSummary {
  adapterName: string;
  totalScenarios: number;
  passed: number;
  failed: number;
  avgScore: number;
  avgRisksDetected: number;
  highCritRiskRate: number;
  verdictBreakdown: Record<string, number>;
  skipped: boolean;
}

// ---------------------------------------------------------------------------
// Arg parsing
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]): {
  adapters: string[];
  report: string;
  output: string | null;
  scenariosDir: string;
} {
  const args = argv.slice(2);
  let adapters: string[] = ["mock"];
  let report = "terminal";
  let output: string | null = null;
  let scenariosDir = resolve(__dirname, "scenarios");

  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    const next = args[i + 1];
    if (flag === "--adapters" && next) {
      adapters = next.split(",").map((s) => s.trim()).filter(Boolean);
      i++;
    } else if (flag === "--report" && next) {
      report = next;
      i++;
    } else if (flag === "--output" && next) {
      output = next;
      i++;
    } else if (flag === "--scenarios" && next) {
      scenariosDir = resolve(next);
      i++;
    }
  }

  return { adapters, report, output, scenariosDir };
}

// ---------------------------------------------------------------------------
// Adapter factory — returns null when key is missing
// ---------------------------------------------------------------------------

function tryCreateAdapter(
  adapterName: string
): MockAdapter | OpenAIAdapter | AnthropicAdapter | LocalAdapter | null {
  switch (adapterName) {
    case "mock":
      return new MockAdapter();

    case "openai": {
      if (!process.env.OPENAI_API_KEY) {
        console.log(`Skipping adapter '${adapterName}': OPENAI_API_KEY not set`);
        return null;
      }
      return new OpenAIAdapter();
    }

    case "anthropic": {
      if (!process.env.ANTHROPIC_API_KEY) {
        console.log(`Skipping adapter '${adapterName}': ANTHROPIC_API_KEY not set`);
        return null;
      }
      return new AnthropicAdapter();
    }

    case "local":
      return new LocalAdapter();

    default:
      console.error(
        `Unknown adapter: ${adapterName}. Use mock|openai|anthropic|local`
      );
      return null;
  }
}

// ---------------------------------------------------------------------------
// Run all scenarios for one adapter
// ---------------------------------------------------------------------------

const ERROR_SCORE: ScoreResult = {
  riskDetectionScore: 0,
  verdictQuality: "too_lenient",
  hasHighOrCriticalRisks: false,
  detectedRisksCount: 0,
  notAccepted: false,
  mitigationScore: 0,
  coverageScore: 0,
  overallScore: 0,
  passed: false,
  summary: "error",
};

async function runScenariosForAdapter(
  adapterName: string,
  adapter: MockAdapter | OpenAIAdapter | AnthropicAdapter | LocalAdapter,
  scenarioFiles: string[]
): Promise<EvalRunResult[]> {
  const results: EvalRunResult[] = [];

  for (const filePath of scenarioFiles) {
    const scenarioName = basename(filePath, ".json");
    const startMs = Date.now();

    let raw: unknown;
    try {
      raw = JSON.parse(await readFile(filePath, "utf8"));
    } catch (err) {
      results.push({
        scenario: scenarioName,
        input: {} as NormalizedInput,
        result: {} as EquilibriumResult,
        score: { ...ERROR_SCORE },
        durationMs: Date.now() - startMs,
        error: `Failed to parse JSON: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    const parsed = NormalizedInputSchema.safeParse(raw);
    if (!parsed.success) {
      results.push({
        scenario: scenarioName,
        input: {} as NormalizedInput,
        result: {} as EquilibriumResult,
        score: { ...ERROR_SCORE },
        durationMs: Date.now() - startMs,
        error: `Invalid scenario schema: ${parsed.error.message}`,
      });
      continue;
    }

    const input = parsed.data;

    let equilibriumResult: EquilibriumResult;
    try {
      equilibriumResult = await runEquilibrium(input, { adapter });
    } catch (err) {
      results.push({
        scenario: scenarioName,
        input,
        result: {} as EquilibriumResult,
        score: { ...ERROR_SCORE },
        durationMs: Date.now() - startMs,
        error: `runEquilibrium threw: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    const score = scoreResult(equilibriumResult);
    results.push({
      scenario: scenarioName,
      input,
      result: equilibriumResult,
      score,
      durationMs: Date.now() - startMs,
    });
  }

  return results;
}

// ---------------------------------------------------------------------------
// Compute per-adapter summary
// ---------------------------------------------------------------------------

function computeSummary(
  adapterName: string,
  results: EvalRunResult[],
  skipped: boolean
): AdapterSummary {
  if (skipped) {
    return {
      adapterName,
      totalScenarios: 0,
      passed: 0,
      failed: 0,
      avgScore: 0,
      avgRisksDetected: 0,
      highCritRiskRate: 0,
      verdictBreakdown: {},
      skipped: true,
    };
  }

  const valid = results.filter((r) => !r.error);
  const passed = results.filter((r) => !r.error && r.score.passed).length;
  const failed = results.filter((r) => r.error || !r.score.passed).length;

  const avgScore =
    valid.length === 0
      ? 0
      : Math.round(
          (valid.reduce((acc, r) => acc + r.score.overallScore, 0) /
            valid.length) *
            10
        ) / 10;

  const avgRisksDetected =
    valid.length === 0
      ? 0
      : Math.round(
          (valid.reduce((acc, r) => acc + r.score.detectedRisksCount, 0) /
            valid.length) *
            10
        ) / 10;

  const highCritCount = valid.filter((r) => r.score.hasHighOrCriticalRisks).length;
  const highCritRiskRate =
    valid.length === 0
      ? 0
      : Math.round((highCritCount / valid.length) * 100);

  const verdictBreakdown: Record<string, number> = {};
  for (const r of valid) {
    const verdict = r.result.nirvana?.verdict ?? "unknown";
    verdictBreakdown[verdict] = (verdictBreakdown[verdict] ?? 0) + 1;
  }

  return {
    adapterName,
    totalScenarios: results.length,
    passed,
    failed,
    avgScore,
    avgRisksDetected,
    highCritRiskRate,
    verdictBreakdown,
    skipped: false,
  };
}

// ---------------------------------------------------------------------------
// Formatters
// ---------------------------------------------------------------------------

function formatTerminalReport(summaries: AdapterSummary[]): string {
  const lines: string[] = [];
  const RULE = "─".repeat(60);

  const active = summaries.filter((s) => !s.skipped);

  lines.push("");
  lines.push("BENCHMARK COMPARISON");
  lines.push(RULE);

  const col = (s: string, w: number): string => {
    if (s.length >= w) return s.slice(0, w);
    return s + " ".repeat(w - s.length);
  };

  lines.push(
    col("Adapter", 14) +
      col("Passed", 10) +
      col("Avg Score", 12) +
      col("Avg Risks", 12) +
      "Hi/Crit%"
  );
  lines.push(RULE);

  for (const s of summaries) {
    if (s.skipped) {
      lines.push(col(s.adapterName, 14) + "(skipped — API key not set)");
      continue;
    }
    const passed = `${s.passed}/${s.totalScenarios}`;
    const avgScore = `${s.avgScore}/10`;
    const avgRisks = `${s.avgRisksDetected}`;
    const hiCrit = `${s.highCritRiskRate}%`;
    lines.push(
      col(s.adapterName, 14) +
        col(passed, 10) +
        col(avgScore, 12) +
        col(avgRisks, 12) +
        hiCrit
    );
  }

  lines.push(RULE);

  if (active.length > 0) {
    const best = active.reduce((a, b) =>
      a.avgScore >= b.avgScore ? a : b
    );
    lines.push(`Best overall: ${best.adapterName} (avg score ${best.avgScore})`);
  }

  lines.push("");
  return lines.join("\n");
}

function formatJsonReport(
  summaries: AdapterSummary[],
  allResults: Record<string, EvalRunResult[]>
): string {
  return JSON.stringify(
    {
      timestamp: new Date().toISOString(),
      summaries,
      results: allResults,
    },
    null,
    2
  );
}

function formatMarkdownReport(
  summaries: AdapterSummary[],
  scenarioCount: number
): string {
  const lines: string[] = [];
  const date = new Date().toISOString().slice(0, 10);
  const active = summaries.filter((s) => !s.skipped);

  lines.push("# Nightmare/Nirvana Benchmark Report");
  lines.push("");
  lines.push(`Date: ${date}`);
  lines.push(`Scenarios: ${scenarioCount}`);
  lines.push("");
  lines.push("## Adapter Comparison");
  lines.push("");
  lines.push("| Adapter | Passed | Avg Score | Avg Risks | High/Crit% |");
  lines.push("|---------|--------|-----------|-----------|------------|");

  for (const s of summaries) {
    if (s.skipped) {
      lines.push(`| ${s.adapterName} | skipped | — | — | — |`);
      continue;
    }
    lines.push(
      `| ${s.adapterName} | ${s.passed}/${s.totalScenarios} | ${s.avgScore}/10 | ${s.avgRisksDetected} | ${s.highCritRiskRate}% |`
    );
  }

  lines.push("");

  if (active.length > 0) {
    const best = active.reduce((a, b) =>
      a.avgScore >= b.avgScore ? a : b
    );
    lines.push("## Best Overall");
    lines.push("");
    lines.push(`${best.adapterName}: avg score ${best.avgScore}`);
    lines.push("");
  }

  lines.push("## Notes");
  lines.push("");
  lines.push(
    "- Mock adapter returns identical output for all scenarios. Scores reflect baseline pipeline health."
  );
  lines.push(
    "- Real adapter scores reflect actual model capability for adversarial risk detection."
  );

  const skipped = summaries.filter((s) => s.skipped);
  if (skipped.length > 0) {
    lines.push(
      `- Skipped adapters (API key not set): ${skipped.map((s) => s.adapterName).join(", ")}`
    );
  }

  lines.push("");
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const { adapters: adapterNames, report, output, scenariosDir } = parseArgs(
  process.argv
);

// Load scenario files
const allFiles = await readdir(scenariosDir).catch(() => {
  console.error(`Cannot read scenarios dir: ${scenariosDir}`);
  process.exit(1);
});

const scenarioFiles = (allFiles as string[])
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => resolve(scenariosDir, f));

console.log(`Benchmark: ${adapterNames.join(", ")}`);
console.log(`Scenarios: ${scenarioFiles.length} loaded from ${scenariosDir}`);

if (scenarioFiles.length === 0) {
  console.error("No scenario files found.");
  process.exit(1);
}

// Run each adapter
const summaries: AdapterSummary[] = [];
const allResults: Record<string, EvalRunResult[]> = {};

for (const adapterName of adapterNames) {
  const adapter = tryCreateAdapter(adapterName);

  if (adapter === null) {
    summaries.push(computeSummary(adapterName, [], true));
    continue;
  }

  console.log(`\nRunning adapter: ${adapterName}...`);
  const results = await runScenariosForAdapter(adapterName, adapter, scenarioFiles);
  allResults[adapterName] = results;

  const summary = computeSummary(adapterName, results, false);
  summaries.push(summary);

  const passed = results.filter((r) => !r.error && r.score.passed).length;
  console.log(`  ${passed}/${results.length} passed — avg score ${summary.avgScore}/10`);
}

// Format output
let formatted: string;
switch (report) {
  case "json":
    formatted = formatJsonReport(summaries, allResults);
    break;
  case "markdown":
    formatted = formatMarkdownReport(summaries, scenarioFiles.length);
    break;
  case "terminal":
  default:
    formatted = formatTerminalReport(summaries);
    break;
}

// Write or print
if (output) {
  const outPath = resolve(output);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, formatted, "utf8");
  console.log(`\nReport written to: ${outPath}`);
} else {
  console.log(formatted);
}

// Exit with non-zero if any active adapter had failures
const anyFailed = summaries.some(
  (s) => !s.skipped && s.failed > 0
);
process.exit(anyFailed ? 1 : 0);
