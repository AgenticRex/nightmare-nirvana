# Nightmare/Nirvana

Adversarial cognition middleware for AI agents.

## Why This Exists

AI systems generate plans, answers, and decisions with forward momentum. This is the Dream layer: useful, fast, and optimistic. But dreams hallucinate. They carry hidden assumptions. They fail silently under pressure because nothing challenged them before execution.

Nightmare attacks that output adversarially across 7 structured passes: contradiction checking, assumption hunting, failure simulation, hallucination detection, adversarial actor modeling, execution fragility analysis, and consequence scanning. It does not reassure. It finds what is wrong.

Nirvana receives the original output and the Nightmare critique, then synthesizes a stable, risk-adjusted verdict. It is not a pessimist that accepts every risk. It preserves genuine upside while eliminating brittle overconfidence. The result is structured middleware any downstream agent can consume and branch on.

## Architecture

```mermaid
flowchart TD
  A[AI Agent Output] --> B[Nightmare Engine]
  B --> C1[contradiction_check]
  B --> C2[assumption_attack]
  B --> C3[failure_simulation]
  B --> C4[hallucination_check]
  B --> C5[adversarial_actor]
  B --> C6[execution_fragility]
  B --> C7[consequence_scan]
  C1 & C2 & C3 & C4 & C5 & C6 & C7 --> D[NightmareOutput]
  D --> E[Nirvana Synthesis]
  A --> E
  E --> F{Verdict}
  F -->|accept| G[Proceed]
  F -->|revise| H[Revised Recommendation]
  F -->|block| I[Halt + Escalate]
  F -->|needs_more_info| J[Request Clarification]
```

## Install

```bash
pnpm add @nightmare-nirvana/core
```

## Quickstart (no API key required)

Use `MockAdapter` for local development and testing. It is fully deterministic and requires no credentials.

```ts
import { runEquilibrium, MockAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Launch a B2B SaaS in 60 days",
    originalOutput:
      "Build MVP, run beta, launch on ProductHunt, target 50 customers.",
    domain: "business",
    riskTolerance: "medium",
    constraints: ["Solo founder", "Budget under $5,000"],
  },
  { adapter: new MockAdapter() }
);

// Primary verdict
console.log(result.nirvana.verdict);              // "revise"
console.log(result.nirvana.nextBestAction);        // "Address top risks then re-evaluate."
console.log(result.nirvana.balancedSummary);       // Narrative explanation

// Nightmare detail
console.log(result.nightmare.detectedRisks);       // Array of DetectedRisk objects
console.log(result.nightmare.hiddenAssumptions);   // String[]
console.log(result.nightmare.failureModes);        // String[]

// Metadata
console.log(result.metadata.modesRun);             // All 7 modes
console.log(result.metadata.adapterName);          // "mock"
```

## Quickstart with a Real Adapter

OpenAI:

```ts
import { runEquilibrium, OpenAIAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Automate customer support with AI",
    originalOutput: "Use GPT-4 to handle all tickets. Expect 80% deflection.",
    domain: "business",
  },
  { adapter: new OpenAIAdapter() } // reads OPENAI_API_KEY from env
);

console.log(result.nirvana.verdict);
console.log(result.nirvana.revisedRecommendation);
```

Anthropic:

```ts
import { runEquilibrium, AnthropicAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Deploy a public-facing AI assistant",
    originalOutput: "Ship Claude integration, no rate limits, launch to beta list.",
    domain: "code",
    riskTolerance: "low",
  },
  { adapter: new AnthropicAdapter() } // reads ANTHROPIC_API_KEY from env
);

console.log(result.nirvana.verdict);
```

## CLI

The package ships a `nightmare-nirvana` binary.

```bash
# Review a plan with the mock adapter
nightmare-nirvana review ./input.json --adapter mock

# Output raw JSON for piping into other tools
nightmare-nirvana review ./input.json --adapter openai --json

# Run only specific modes
nightmare-nirvana review ./input.json --modes contradiction_check,hallucination_check

# Anthropic adapter
nightmare-nirvana review ./input.json --adapter anthropic
```

The input file must be a JSON object matching the input schema. Run with no arguments to see the full usage message.

## Middleware Pattern: Equilibrium Gate

Place `runEquilibrium` between an agent's output and its execution step. Branch on the verdict.

```ts
import { runEquilibrium, AnthropicAdapter } from "@nightmare-nirvana/core";

async function equilibriumGate(agentOutput: string, goal: string) {
  const adapter = new AnthropicAdapter();

  const { nirvana } = await runEquilibrium(
    { goal, originalOutput: agentOutput },
    { adapter }
  );

  if (nirvana.verdict === "block") {
    throw new Error(`Plan blocked: ${nirvana.blockedActions.join(", ")}`);
  }

  if (nirvana.verdict === "needs_more_info") {
    return { status: "clarify", questions: nirvana.requiredClarifications };
  }

  if (nirvana.verdict === "revise") {
    return { status: "revised", output: nirvana.revisedRecommendation };
  }

  return { status: "proceed", output: agentOutput };
}
```

## Public API

| Function | Description |
|----------|-------------|
| `runNightmare(input, options)` | Run adversarial analysis only. Returns `NightmareOutput`. |
| `runNirvana(input, nightmare, options)` | Run synthesis only. Requires existing `NightmareOutput`. Returns `NirvanaOutput`. |
| `runEquilibrium(input, options)` | Run full pipeline: nightmare then nirvana. Returns `EquilibriumResult`. |

All three functions accept a `NormalizedInput` and a `ModelAdapter`. All return Zod-validated output. None throw on adapter or parse failures; they degrade gracefully instead.

## Input Schema

```ts
{
  goal: string           // Required. What the agent was trying to accomplish.
  originalOutput: string // Required. The AI output to evaluate.
  domain?: "general" | "business" | "code" | "legal" | "medical" | "finance" | "security" | "personal"
  riskTolerance?: "low" | "medium" | "high"    // Defaults to "medium"
  constraints?: string[]
  sources?: Array<{ title?: string; url?: string; excerpt?: string }>
  context?: Record<string, unknown>
}
```

## Nightmare Modes

| Mode | What It Finds |
|------|---------------|
| `contradiction_check` | Internal contradictions, impossible logic, circular reasoning |
| `assumption_attack` | Unstated assumptions, fragile dependencies |
| `failure_simulation` | What breaks first under real conditions or timeline pressure |
| `hallucination_check` | Unsupported claims, invented statistics, unverifiable statements |
| `adversarial_actor` | Competitor, regulator, and malicious user attack vectors |
| `execution_fragility` | Real-world implementation blockers, missing skills or tools |
| `consequence_scan` | Second-order effects, reputational and regulatory risks |

Run a subset by passing `modes: ["contradiction_check", "hallucination_check"]` to `runEquilibrium` or `runNightmare`.

## Nirvana Verdicts

| Verdict | Meaning | Caller Action |
|---------|---------|---------------|
| `accept` | Output is solid. Risks are manageable or already mitigated. | Proceed. Monitor `topRisks`. |
| `revise` | Merit exists but specific elements are flawed or missing. | Use `revisedRecommendation`. Address `mitigations` before executing. |
| `block` | Output is too flawed or dangerous to proceed with. | Stop. Log `blockedActions`. Surface `requiredClarifications`. |
| `needs_more_info` | Verdict cannot be reached. Context is insufficient. | Surface `requiredClarifications` to the user. Re-run after providing more context. |

## Adding an Adapter

Implement one interface:

```ts
import type { ModelAdapter, AdapterCompleteInput } from "@nightmare-nirvana/core";

export class MyAdapter implements ModelAdapter {
  readonly name = "my-adapter";

  async complete(input: AdapterCompleteInput): Promise<string> {
    // Call your LLM provider here.
    // Return the raw string response. The engine handles JSON extraction.
    // Throw on HTTP or API errors so the engine can emit informative meta-risks.
  }
}
```

See [docs/adapter-spec.md](docs/adapter-spec.md) for the full contract, error semantics, and `MockAdapter` test patterns.

## Running Tests

```bash
pnpm install
pnpm -C packages/core test
```

No API keys required. The full test suite runs against `MockAdapter`.

## Evals

The eval suite runs adversarial scenarios against the full pipeline to measure how well Nightmare/Nirvana detects flaws.

Run with the mock adapter (no API key required):

```bash
pnpm run evals
pnpm run evals -- --adapter mock
```

Run with a real model:

```bash
OPENAI_API_KEY=sk-... pnpm run evals -- --adapter openai
ANTHROPIC_API_KEY=sk-... pnpm run evals -- --adapter anthropic
```

Output options:

```bash
pnpm run evals -- --adapter openai --report markdown --output evals/reports/latest.md
pnpm run evals -- --adapter openai --report json --output evals/reports/latest.json
```

15 scenarios cover: hallucination, contradictions, fragile execution, adversarial actors, impossible assumptions, business strategy risks, code architecture flaws, legal-adjacent data risks, security vulnerabilities, autonomous agent overreach, and more.

With a mock adapter, all scenarios pass trivially (the mock always returns "revise" with fixed output). With a real adapter, scores become meaningful and differential. Scenarios are designed so a capable model should detect the embedded flaws and score above 6/10.

## Roadmap

- Parallel mode execution behind a flag for lower latency
- Streaming support for real-time risk reporting
- Additional adapters: Mistral, Groq, Together.ai
- Scoring calibration for domain-specific risk weighting
- MCP server wrapper for direct integration with Claude Code and similar tools

## Disclaimer

Nightmare/Nirvana reviews AI-generated outputs and returns structured risk assessments. It is adversarial cognition middleware, not a replacement for expert judgment.

Output from this system should not be treated as legal, medical, financial, or safety-critical advice. In domains where expert judgment is required, use the output as one structured input among many, not as a final authority.

The eval scenarios in evals/scenarios/ contain intentionally flawed AI outputs designed to test the system. They are test fixtures, not real recommendations.

## Using with Claude Code

This project includes a `CLAUDE.md` that gives Claude Code full context on the architecture, commands, key files, and how to extend the engine.

```bash
claude    # Start Claude Code — reads CLAUDE.md automatically
```

When working in this repo, Claude Code will understand the Nightmare/Nirvana pipeline, which files to edit for a new mode or adapter, and how to run the test and eval suites without an API key.

## License

MIT

---

Built by [AgenticRex](https://github.com/AgenticRex).
