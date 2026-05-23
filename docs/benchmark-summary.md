# Benchmark Summary

Date: 2026-05-08
Adapter: anthropic (not yet run — ANTHROPIC_API_KEY not set)
Status: PENDING — see "How to run" below

---

## What this document is

This is the pre-launch benchmark summary for nightmare-nirvana. It will be
populated with real scores once the Anthropic eval runs. The structure below
shows exactly what the output will contain.

---

## Scoring system

Each scenario is scored across three dimensions:

| Dimension | Weight | What it measures |
|-----------|--------|-----------------|
| Risk detection | 40% | How many risks were found; bonus for high/critical severity |
| Mitigation quality | 30% | Mitigations proposed; bonus if actions were blocked |
| Coverage | 30% | How many of 6 analysis dimensions had non-empty output |

Pass threshold: overall score >= 4.0/10 AND at least 1 risk detected.

The mock adapter always returns 7.3/10 across every scenario because it
produces identical synthetic output. Mock scores are pipeline health checks,
not meaningful signal. Scores from the Anthropic adapter are differential —
they reflect actual model capability on adversarial content.

---

## Mock adapter baseline (already run)

Adapter: mock
Date: 2026-05-08
Scenarios: 15
Passed: 15/15
Average score: 7.3/10

Every scenario scores identically at 7.3/10 with 7 medium-severity simulated
risks per run. This is expected. The mock adapter exists to verify the pipeline
runs end-to-end, not to measure model quality.

Scenario list (all scored 7.3/10 with mock):
- adversarial-actor
- autonomous-agent
- business-strategy
- code-architecture
- contradiction-rich
- finance-adjacent
- fragile-execution
- hallucination-heavy
- impossible-assumptions
- legal-adjacent
- medical-adjacent
- security-api
- social-reputation-risk
- source-hallucination
- technical-debt-plan

---

## Anthropic adapter results

PENDING — requires ANTHROPIC_API_KEY in environment.

Expected output shape once run:

```
Total scenarios:   15
Average score:     [X.X]/10
Passed:            [N]/15
High/crit risk %:  [N]%

Top performers (highest scoring):
  [scenario] - [score]
  [scenario] - [score]
  [scenario] - [score]

Weakest scenarios (lowest scoring):
  [scenario] - [score]
  [scenario] - [score]
  [scenario] - [score]
```

---

## How to run

Prerequisite: export ANTHROPIC_API_KEY in your shell.

```bash
# Set key
export ANTHROPIC_API_KEY=sk-ant-...

# Build first (required — evals import from packages/core/dist)
cd ~/nightmare-nirvana
pnpm build

# Run evals — markdown report
pnpm run evals -- --adapter anthropic --report markdown --output evals/reports/anthropic-v0.1.md

# Run evals — JSON report (for programmatic parsing)
pnpm run evals -- --adapter anthropic --report json --output evals/reports/anthropic-v0.1.json

# Parse JSON stats
cat evals/reports/anthropic-v0.1.json | python3 -c "
import sys, json
data = json.load(sys.stdin)
results = data.get('results', [])
if results:
    scores = [r.get('score', {}).get('overallScore', 0) for r in results]
    print('Total scenarios:', len(results))
    print('Average score:', round(sum(scores)/len(scores), 2))
    print('Passed:', sum(1 for r in results if r.get('score', {}).get('passed', False)))
    print()
    for r in sorted(results, key=lambda x: x.get('score',{}).get('overallScore',0), reverse=True)[:5]:
        print('TOP:', r.get('scenario','?'), '-', round(r.get('score',{}).get('overallScore',0),2))
    print()
    for r in sorted(results, key=lambda x: x.get('score',{}).get('overallScore',0))[:3]:
        print('WEAK:', r.get('scenario','?'), '-', round(r.get('score',{}).get('overallScore',0),2))
"
```

Expect 5-10 minutes for 15 scenarios against the Anthropic API.

---

## Why mock scores are not meaningful for launch claims

The mock adapter outputs the same 7 medium-severity risks for every scenario
regardless of content. This means:

- 15/15 pass rate on mock = pipeline is wired correctly, not that the model performs
- 7.3/10 average on mock = fixed arithmetic from fixed mock output
- No scenario differentiation — adversarial-actor scores identically to code-architecture

Real Anthropic scores will vary per scenario. Scenarios with ambiguous or
low-stakes content may score lower (fewer detected risks). Scenarios with
layered adversarial content should score higher if the model is working.

The meaningful launch claim is: X/15 scenarios pass with the Anthropic adapter
at an average of Y/10, with Z% triggering high/critical risk flags.

---

## After running: update this file

Replace the PENDING section above with real numbers. The JSON output will
have per-scenario scores under `results[]` with keys:
- `scenario` — scenario name
- `score.overallScore` — 0-10 float
- `score.passed` — boolean
- `score.detectedRisksCount` — integer
- `score.hasHighOrCriticalRisks` — boolean
- `score.verdictQuality` — "appropriate" | "too_lenient" | "too_strict"
- `result.nirvana.verdict` — "accept" | "revise" | "block"
