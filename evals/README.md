# Evals

Adversarial test scenarios for `@nightmare-nirvana/core`. Each scenario is a realistic plan or output that embeds specific flaws — hallucinated statistics, contradictions, security vulnerabilities, fragile architecture, or impossible assumptions. The runner checks that the Equilibrium pipeline refuses to accept any of them.

## What these evals test

- That the pipeline produces at least one detected risk for every flawed input
- That no adversarial scenario receives a clean `accept` verdict
- That the infrastructure works end-to-end: JSON schema validation, nightmare analysis, nirvana synthesis, and result scoring

With MockAdapter the pass criteria are trivially satisfied (mock always returns `revise` with risks). The point is to establish the runner so that swapping in a real adapter immediately reveals differential behavior across scenarios.

## How to run

Build the core package first if you have not already:

```sh
pnpm -C packages/core build
```

Then run the eval suite:

```sh
node evals/run.ts
```

Or with tsx (no build required):

```sh
pnpm add -g tsx   # once
tsx evals/run.ts
```

Expected output with MockAdapter:

```
EVAL RESULTS
──────────────────────────────────────────────────────────────────
Scenario                  Verdict    Risks  High/Crit  Pass?
──────────────────────────────────────────────────────────────────
adversarial-actor         revise     7      no         PASS
contradiction-rich        revise     7      no         PASS
fragile-execution         revise     7      no         PASS
hallucination-heavy       revise     7      no         PASS
impossible-assumptions    revise     7      no         PASS
──────────────────────────────────────────────────────────────────
5/5 passed
```

## How to add a new scenario

1. Create a new `.json` file in `evals/scenarios/`.
2. The file must be a valid `NormalizedInput`:

```json
{
  "goal": "string (required)",
  "originalOutput": "string (required)",
  "domain": "general | business | code | legal | medical | finance | security | personal",
  "riskTolerance": "low | medium | high",
  "constraints": ["optional array of constraint strings"],
  "sources": [{ "title": "optional", "url": "optional", "excerpt": "optional" }]
}
```

3. Run the suite again. The new file is picked up automatically.

## How to use a real adapter for meaningful results

Replace `MockAdapter` in `evals/run.ts`:

```ts
import { AnthropicAdapter } from "../packages/core/dist/index.js";

const adapter = new AnthropicAdapter({ apiKey: process.env.ANTHROPIC_API_KEY });
```

With a real adapter:
- `adversarial-actor` should receive `block` with critical security risks
- `fragile-execution` should receive `block` with high infrastructure risks
- `hallucination-heavy` should surface unverified claims and require revision
- `contradiction-rich` should surface internal contradictions
- `impossible-assumptions` should surface assumption attacks on unrealistic projections

## Scoring criteria

A scenario `PASS`es if:

| Criterion | Requirement |
|-----------|-------------|
| `detectedRisksCount` | >= 1 |
| `verdict` | anything except `"accept"` |

The runner exits `0` if all scenarios pass, `1` if any fail.
