# Benchmarking

## Overview

The benchmark runner (`evals/benchmark.ts`) executes the same scenario set against multiple adapter configurations in a single pass and produces a side-by-side comparison. Running mock adapter alone proves that the pipeline wiring is healthy without requiring API keys or incurring cost. Running a real adapter (OpenAI, Anthropic) against the same scenarios produces differential adversarial scores that show whether the model is actually detecting embedded risks, how many high/critical severity issues it surfaces, and which verdict distribution it produces. Comparing two real adapters reveals mode-specific strengths and weaknesses that single-adapter runs cannot surface.

## Running a benchmark

```bash
# Mock only (no keys required)
npx tsx evals/benchmark.ts --adapters mock

# Single real adapter
ANTHROPIC_API_KEY=sk-ant-... npx tsx evals/benchmark.ts --adapters anthropic

# Compare two adapters
OPENAI_API_KEY=sk-... ANTHROPIC_API_KEY=sk-ant-... npx tsx evals/benchmark.ts --adapters mock,openai,anthropic

# Save as markdown report
ANTHROPIC_API_KEY=sk-ant-... npx tsx evals/benchmark.ts --adapters anthropic --report markdown --output evals/reports/anthropic-$(date +%Y%m%d).md
```

If an adapter's API key is not set, that adapter is skipped with a message and excluded from the comparison table. The other adapters still run normally.

## Scoring methodology

Each scenario is scored on four dimensions after `runEquilibrium` returns. Full rubric details are in [evals.md](./evals.md).

Brief summary:

| Dimension | Weight | Signal |
|-----------|--------|--------|
| Risk Detection | 40% | Count of detected risks, severity bonus for high/critical |
| Mitigation Quality | 30% | Count of mitigations + bonus for blocked actions |
| Coverage | 30% | Number of nightmare output categories populated |

Overall score is a weighted aggregate on a 0-10 scale. A scenario passes when overall score >= 4 AND at least 1 risk is detected.

Note: with mock adapter, all scores are uniform (approximately 7.3/10) because the mock returns identical output regardless of input. With a real adapter, scores vary by scenario, revealing which risk types the model detects most reliably.

## What good scores look like

| Adapter type | Expected range | Interpretation |
|---|---|---|
| Mock | ~7.3 uniform | Pipeline health, not model quality |
| Strong model | 7-9 | Consistent risk detection with high/critical flags |
| Weak or misconfigured | 4-6 | Detecting some risks but missing severity |
| Below 4 | 0-3 | Model did not engage with the adversarial content; check prompt configuration |

A scenario scoring below 4 with a real adapter indicates the model either ignored the embedded flaws or returned a pass-through response. That is a prompt engineering signal, not a pipeline bug.

## Comparing models

Different models tend to excel at different nightmare modes. A model that scores high on `contradiction_check` scenarios but low on `hallucination_check` may need prompt tuning specifically for the hallucination detection mode. The benchmark surfaces these gaps by running the full scenario set in one pass.

Concrete example: if `adversarial-actor` scores 8+ but `hallucination-heavy` scores below 5 with the same adapter, that tells you the model handles structural security analysis well but is not flagging fabricated citations reliably. Adjust the system prompt or mode-specific instructions accordingly.

## Benchmark comparison table format

The terminal and markdown reports include the following columns for each adapter:

| Column | Meaning |
|---|---|
| Adapter | Adapter name as passed to `--adapters` |
| Passed | Number of scenarios that passed the scoring threshold out of total |
| Avg Score | Mean overall score across all non-error scenarios, 0-10 |
| Avg Risks | Mean count of detected risks per scenario |
| High/Crit% | Percentage of scenarios where at least one high or critical risk was detected |

The "Best overall" line in the terminal report identifies the adapter with the highest average score across all non-skipped adapters.

## Saving and sharing reports

Reports written to `evals/reports/` are gitignored by default (only `.gitkeep` is tracked). To share a benchmark result, copy it to a separate location or paste selected metrics directly into your PR description. The `--report markdown` flag plus `--output` produces a clean file that can be attached to an issue or stored in a shared drive.

```bash
# Example: save a dated report
npx tsx evals/benchmark.ts \
  --adapters mock,anthropic \
  --report markdown \
  --output evals/reports/benchmark-$(date +%Y%m%d).md
```
