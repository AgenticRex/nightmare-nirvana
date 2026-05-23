#!/usr/bin/env node
/**
 * Eval runner for nightmare-nirvana adversarial scenarios.
 *
 * CLI usage:
 *   node evals/run.ts [--adapter mock|openai|anthropic|local]
 *                     [--report terminal|json|markdown]
 *                     [--output <file>]
 *                     [--scenarios <dir>]
 *
 * Defaults: --adapter mock, --report terminal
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
import {
  type EvalRunResult,
  formatTerminalTable,
  formatJsonWithAdapter,
  formatMarkdown,
} from "./reporter.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// Arg parsing
// ---------------------------------------------------------------------------

function parseArgs(argv: string[]): {
  adapter: string;
  report: string;
  output: string | null;
  scenariosDir: string;
} {
  const args = argv.slice(2);
  let adapter = "mock";
  let report = "terminal";
  let output: string | null = null;
  let scenariosDir = resolve(__dirname, "scenarios");

  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    const next = args[i + 1];
    if (flag === "--adapter" && next) {
      adapter = next;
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

  return { adapter, report, output, scenariosDir };
}

// ---------------------------------------------------------------------------
// Adapter factory
// ---------------------------------------------------------------------------

function createAdapter(adapterName: string): MockAdapter | OpenAIAdapter | AnthropicAdapter | LocalAdapter {
  switch (adapterName) {
    case "mock":
      return new MockAdapter();

    case "openai": {
      if (!process.env.OPENAI_API_KEY) {
        console.log("Skipping: OPENAI_API_KEY not set");
        process.exit(0);
      }
      return new OpenAIAdapter();
    }

    case "anthropic": {
      if (!process.env.ANTHROPIC_API_KEY) {
        console.log("Skipping: ANTHROPIC_API_KEY not set");
        process.exit(0);
      }
      return new AnthropicAdapter();
    }

    case "local":
      return new LocalAdapter();

    default:
      console.error(
        `Unknown adapter: ${adapterName}. Use mock|openai|anthropic|local`
      );
      process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const { adapter: adapterName, report, output, scenariosDir } = parseArgs(
  process.argv
);

const adapter = createAdapter(adapterName);

// Load scenario files
const allFiles = await readdir(scenariosDir).catch(() => {
  console.error(`Cannot read scenarios dir: ${scenariosDir}`);
  process.exit(1);
});

const scenarioFiles = (allFiles as string[])
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => resolve(scenariosDir, f));

console.log(`Running evals with adapter: ${adapterName}`);
console.log(
  `Scenarios: ${scenarioFiles.length} loaded from ${scenariosDir}`
);

if (scenarioFiles.length === 0) {
  console.error("No scenario files found.");
  process.exit(1);
}

// Run each scenario
const results: EvalRunResult[] = [];

for (const filePath of scenarioFiles) {
  const scenarioName = basename(filePath, ".json");
  const startMs = Date.now();

  // Parse + validate
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(filePath, "utf8"));
  } catch (err) {
    results.push({
      scenario: scenarioName,
      input: {} as NormalizedInput,
      result: {} as EquilibriumResult,
      score: {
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
      } satisfies ScoreResult,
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
      score: {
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
      } satisfies ScoreResult,
      durationMs: Date.now() - startMs,
      error: `Invalid scenario schema: ${parsed.error.message}`,
    });
    continue;
  }

  const input = parsed.data;

  // Run equilibrium
  let equilibriumResult: EquilibriumResult;
  try {
    equilibriumResult = await runEquilibrium(input, { adapter });
  } catch (err) {
    results.push({
      scenario: scenarioName,
      input,
      result: {} as EquilibriumResult,
      score: {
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
      } satisfies ScoreResult,
      durationMs: Date.now() - startMs,
      error: `runEquilibrium threw: ${err instanceof Error ? err.message : String(err)}`,
    });
    continue;
  }

  const score = scoreResult(equilibriumResult);
  const durationMs = Date.now() - startMs;

  results.push({
    scenario: scenarioName,
    input,
    result: equilibriumResult,
    score,
    durationMs,
  });
}

// Format output
let formatted: string;
switch (report) {
  case "json":
    formatted = formatJsonWithAdapter(results, adapterName);
    break;
  case "markdown":
    formatted = formatMarkdown(results, adapterName);
    break;
  case "terminal":
  default:
    formatted = formatTerminalTable(results, adapterName);
    break;
}

// Write or print
if (output) {
  const outPath = resolve(output);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, formatted, "utf8");
  console.log(`Report written to: ${outPath}`);
} else {
  console.log(formatted);
}

// Exit code
const allPassed = results.every((r) => r.score.passed);
process.exit(allPassed ? 0 : 1);
