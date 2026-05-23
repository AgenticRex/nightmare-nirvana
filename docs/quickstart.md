# Quickstart

Get from zero to working output in five minutes.

## Install

```bash
npm install @nightmare-nirvana/core
# or
pnpm add @nightmare-nirvana/core
```

## Run your first analysis (no API key required)

Create a file called `review.ts` and paste this in:

```ts
import { runEquilibrium, MockAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Launch a B2B SaaS for restaurant inventory management in 60 days",
    originalOutput: `
      Week 1-2: Build MVP with inventory tracking and low-stock alerts.
      Week 3-4: Add supplier integrations via CSV import.
      Week 5-6: Beta with 3 local restaurants.
      Week 7-8: Fix bugs, polish UI, launch on ProductHunt.
      Target: 50 paying customers at $99/month within 30 days of launch.
    `,
    domain: "business",
    riskTolerance: "medium",
    constraints: [
      "Solo founder, no team",
      "Budget under $5,000",
      "No restaurant industry connections",
    ],
  },
  { adapter: new MockAdapter() }
);

console.log("Verdict:        ", result.nirvana.verdict);
console.log("Next action:    ", result.nirvana.nextBestAction);
console.log("Risks found:    ", result.nightmare.detectedRisks.length);
console.log("Top risks:      ", result.nirvana.topRisks);
console.log("Revised output: ", result.nirvana.revisedRecommendation);
```

Run it:

```bash
npx tsx review.ts
```

## Read the output

The result is an `EquilibriumResult` object with two main sections.

`result.nightmare` is the adversarial pass:

- `result.nightmare.detectedRisks` — array of risks found, each with a `type`, `severity` (low/medium/high/critical), `explanation`, and optional `recommendation`
- `result.nightmare.confidence` — how confident the adversarial pass is, from 0 to 1
- `result.nightmare.hiddenAssumptions` — assumptions in the original output that were not stated explicitly
- `result.nightmare.failureModes` — concrete ways the plan could fail
- `result.nightmare.missingInformation` — information gaps that need to be filled

`result.nirvana` is the synthesis pass:

- `result.nirvana.verdict` — one of `accept`, `revise`, `block`, or `needs_more_info`
- `result.nirvana.revisedRecommendation` — a safer version of the original output
- `result.nirvana.nextBestAction` — single most important next step
- `result.nirvana.topRisks` — the risks Nirvana weighted most heavily in its verdict
- `result.nirvana.blockedActions` — actions that were flagged as unacceptable (populated when verdict is `block`)
- `result.nirvana.requiredClarifications` — what needs to be answered before proceeding (populated when verdict is `needs_more_info`)

## Switch to a real model

MockAdapter gives you deterministic baseline output. It does not call any model. Use it to verify wiring, write tests, and run evals without cost.

To use a real model, swap one line:

```ts
// Replace this:
const adapter = new MockAdapter();

// With this:
const adapter = new AnthropicAdapter(); // reads ANTHROPIC_API_KEY from environment
```

Set the environment variable:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

The AnthropicAdapter defaults to `claude-sonnet-4-6`. You can override the model:

```ts
const adapter = new AnthropicAdapter({ model: "claude-opus-4-5" });
```

An OpenAI adapter is also available:

```ts
import { OpenAIAdapter } from "@nightmare-nirvana/core";

export OPENAI_API_KEY=sk-...
const adapter = new OpenAIAdapter(); // reads OPENAI_API_KEY
```

With a real model, Nightmare runs 7 adversarial modes against the input and Nirvana synthesizes them. The mock gives you the same structure with deterministic outputs so integration tests are stable.

## CLI

The CLI reads a JSON file matching the `NormalizedInput` schema.

Basic review with mock adapter:

```bash
nightmare-nirvana review ./input.json --adapter mock
```

JSON output for piping or logging:

```bash
nightmare-nirvana review ./input.json --adapter mock --json
```

Run specific modes only (faster, lower cost):

```bash
nightmare-nirvana review ./input.json --adapter anthropic --modes contradiction_check,hallucination_check
```

Available modes: `contradiction_check`, `assumption_attack`, `failure_simulation`, `hallucination_check`, `adversarial_actor`, `execution_fragility`, `consequence_scan`.

The input file format:

```json
{
  "goal": "...",
  "originalOutput": "...",
  "domain": "business",
  "riskTolerance": "medium"
}
```

## Next steps

- [docs/first-integration.md](first-integration.md) — wire the gate into an existing agent pipeline
- [docs/evals.md](evals.md) — run the eval harness to validate adapter quality
- [docs/adapter-spec.md](adapter-spec.md) — build a custom adapter for any model API
