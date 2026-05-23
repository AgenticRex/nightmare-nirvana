# Launch Assets — Nightmare/Nirvana v0.1.0

All assets are pre-launch only. Do not publish until cleared.

---

## 1. X/Twitter Launch Thread

---

**Tweet 1 — The gap**

AI agents generate plans, answers, and decisions. Most pipelines send that output directly to execution. There is no adversarial layer in between. Nothing checks whether the plan contradicts itself, rests on invisible assumptions, or fails the moment real conditions apply.

---

**Tweet 2 — What Nightmare does**

Nightmare is a red-team engine that runs 7 structured adversarial passes against any AI-generated output before it executes:

contradiction_check / assumption_attack / failure_simulation / hallucination_check / adversarial_actor / execution_fragility / consequence_scan

Each pass calls your model once through a swappable adapter.

---

**Tweet 3 — What Nirvana does**

Nirvana is not a pessimist. It receives the original output and the full Nightmare critique, then synthesizes a stable, risk-adjusted result.

It preserves genuine upside. It eliminates brittle overconfidence. It does not reject everything.

That is the difference between red-team input and red-team synthesis.

---

**Tweet 4 — The verdict system**

Nirvana returns one of four verdicts your agent branches on:

accept — proceed as-is
revise — here is the corrected recommendation
block — halt and escalate, reasons attached
needs_more_info — clarification required before proceeding

Each verdict carries: confidence score, mitigations, blocked actions, next best action.

---

**Tweet 5 — 10-line quickstart**

```ts
import { runEquilibrium, MockAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Launch a B2B SaaS in 60 days",
    originalOutput: "Build MVP, run beta, launch on ProductHunt.",
    domain: "business",
    riskTolerance: "medium",
  },
  { adapter: new MockAdapter() }
);

console.log(result.nirvana.verdict); // "revise"
console.log(result.nirvana.nextBestAction);
```

No API key. MockAdapter is fully deterministic.

---

**Tweet 6 — CLI**

Ships with a CLI:

```
nightmare-nirvana review ./plan.json
```

Runs the full pipeline, prints a plain-text report with verdict, top risks, hidden assumptions, and recommended mitigations.

Works against any JSON file that matches the NormalizedInput schema.

---

**Tweet 7 — Integration**

Works with any framework. First-class integrations for LangGraph and Hermes included. Generic adapter pattern means it drops into CrewAI, AutoGen, or any custom agent loop.

No global state. No singletons. Pure functions. Safe to run inside any agent iteration.

---

**Tweet 8 — Install**

```
pnpm add @nightmare-nirvana/core
```

MIT. Open source. Adapters for OpenAI, Anthropic, local (Ollama-compatible), and mock included out of the box.

GitHub: https://github.com/AgenticRex/nightmare-nirvana
npm: https://www.npmjs.com/package/@nightmare-nirvana/core

---

**Tweet 9 — Eval framework (optional)**

Ships with an eval framework. Write scenarios, assert on verdict, confidence, and specific risk detection. Deterministic via MockAdapter.

The hard part of evaluating adversarial critique systems is ground truth. The eval tooling is there; the benchmark numbers are early and should be treated as such.

---

---

## 2. Hacker News Launch Post

**Title:** Show HN: Nightmare/Nirvana – adversarial cognition middleware for AI agents (github.com/AgenticRex/nightmare-nirvana)

**Body:**

AI agent pipelines are missing a layer: adversarial review between output generation and execution. Most systems go from LLM output directly to action. Nothing checks whether the output is internally consistent, rests on hidden assumptions, or will fail under real conditions. Nightmare/Nirvana is a TypeScript middleware package that fills that gap.

It works in two stages.

Nightmare runs 7 structured passes against any AI-generated output. Each pass is a focused adversarial prompt: contradiction_check finds internal conflicts and impossible logic; assumption_attack surfaces unstated dependencies; failure_simulation runs the plan under real-world pressure; hallucination_check flags unsupported claims; adversarial_actor models hostile external perspectives (competitor, regulator, malicious user); execution_fragility finds what makes the plan impossible to ship; consequence_scan looks for second-order effects. Each mode calls your configured model adapter once. Results are aggregated and deduplicated across passes.

Nirvana receives the original output and the full Nightmare critique, then makes a single synthesis call. It returns a structured verdict: accept, revise, block, or needs_more_info. Each verdict includes confidence, specific mitigations, blocked actions, and a next best action. Your agent branches on the verdict.

The system never throws on adapter or parse failures. A failing mode emits a meta-risk and other modes continue. You always get a structured EquilibriumResult. The only throw is on invalid NormalizedInput, which is a caller bug.

What ships in v0.1.0: the core pipeline, 7 Nightmare modes, Nirvana synthesis, 4-verdict system, OpenAI/Anthropic/local/mock adapters, LangGraph and generic integrations, CLI, eval framework, and full TypeScript types via Zod schemas.

Honest limitations: the mock adapter is deterministic but not realistic. Benchmark numbers from the eval suite are early-stage and should not be taken as production accuracy claims. Real results depend heavily on the model you wire in. The eval framework is the mechanism to measure that, not a finished benchmark.

Looking for feedback on: the adapter interface design, whether 7 modes is the right granularity or if some should merge, and what scenarios people would want in the eval suite.

GitHub: https://github.com/AgenticRex/nightmare-nirvana

---

---

## 3. GitHub Release Description — v0.1.0

**v0.1.0 — Initial release**

First public release of `@nightmare-nirvana/core`.

What is in this release:

- Core pipeline: `runEquilibrium`, `runNightmare`, `runNirvana`
- 7 Nightmare adversarial modes: contradiction_check, assumption_attack, failure_simulation, hallucination_check, adversarial_actor, execution_fragility, consequence_scan
- Nirvana synthesis with 4-verdict output: accept, revise, block, needs_more_info
- Model adapters: OpenAI, Anthropic, local (Ollama-compatible), MockAdapter (no API key required)
- Framework integrations: LangGraph, Hermes, generic adapter
- CLI: `nightmare-nirvana review <file>`
- Eval framework with deterministic test harness
- Full TypeScript types, Zod-validated schemas throughout

Breaking changes: none (initial release).

Known limitations: MockAdapter produces deterministic outputs for testing; it does not simulate realistic model behavior. Eval benchmarks are early-stage and should not be extrapolated to production accuracy. The system degrades gracefully on adapter failure but accuracy depends on the model you configure.

What is next: additional framework integrations, streaming verdict support, mode-level confidence weighting, richer eval scenarios.

---

---

## 4. Product Hunt Launch Copy

**Tagline:**
Adversarial review layer for AI agent pipelines

**Description (260 chars):**
AI agents execute plans with no adversarial review step. Nightmare/Nirvana adds one. Seven structured attack passes. One structured verdict: accept, revise, block, or needs_more_info. Drop in before execution. Works with any model, any framework. MIT.

**Maker comment (first comment):**

I built this because I kept running AI-generated plans that looked solid until they hit reality. The class of failures I kept seeing was not bad output formatting, not wrong syntax, not missing fields. It was things like: plans that assumed a budget that was not stated, architectures that depended on services that did not exist in the target region, recommendations that contradicted themselves across two paragraphs, and strategies that worked only if a competitor did nothing.

Prompt tuning does not fix this class of problem. You can write better prompts and still get outputs that pass every structural check and fail every real-world check. What was missing was a dedicated adversarial layer that ran after the output existed and attacked it before anything acted on it.

That is what Nightmare/Nirvana does.

Nightmare runs 7 structured passes. Each pass is a separate prompt with a specific adversarial job: find contradictions, surface hidden assumptions, simulate failure, check for hallucinations, model hostile actors, identify execution fragility, scan for downstream consequences. The passes run sequentially through any model adapter you configure. Results are aggregated and deduplicated.

Nirvana then synthesizes everything into one of four verdicts your agent can branch on. It is not a pessimist that accepts every risk. It preserves genuine upside. The goal is a stable, risk-adjusted signal, not a rejection machine.

The whole thing is pure functions, no global state, no singletons. Safe to run inside any agent loop without side effects.

v0.1.0 ships with adapters for OpenAI, Anthropic, local (Ollama-compatible), and a deterministic mock for testing without any API key. LangGraph and generic framework integrations are included. There is a CLI for reviewing plan files directly.

What I am looking for feedback on: the 7-mode breakdown, the adapter interface, and what scenarios matter most to people building production agent systems.

npm: https://www.npmjs.com/package/@nightmare-nirvana/core
GitHub: https://github.com/AgenticRex/nightmare-nirvana

---

---

## 5. LinkedIn / Newsletter Launch Post

Most AI agent systems have three layers: input, model, output. The output goes somewhere. It gets executed, stored, forwarded, or acted on. What almost no system has is a fourth layer: adversarial review between the output and the action.

The failure mode this creates is predictable. AI-generated plans look clean at surface level. They are grammatically correct, structurally coherent, and formatted well. What they carry underneath is harder to see: implicit assumptions about context that was never stated, internal contradictions across sections, failure modes that only appear under real load, and second-order consequences no one thought to ask about.

I built Nightmare/Nirvana to fill that gap.

It is a TypeScript middleware package. You pass it any AI-generated output. It runs seven adversarial passes against that output using whatever model adapter you configure. Contradiction checking, assumption attack, failure simulation, hallucination detection, adversarial actor modeling, execution fragility analysis, and consequence scanning. Each pass is a separate structured prompt. Results are aggregated.

A synthesis layer then produces a single structured verdict: accept, revise, block, or needs_more_info. Each verdict carries confidence, specific mitigations, and a recommended next action. Your agent branches on the verdict instead of executing blindly.

It ships with adapters for OpenAI, Anthropic, local models, and a deterministic mock that requires no API key. There is a CLI, a LangGraph integration, and a full eval framework. Everything is pure functions with no global state, so it drops into any agent loop without side effects.

v0.1.0 is out now. MIT, open source.

GitHub: https://github.com/AgenticRex/nightmare-nirvana
npm: https://www.npmjs.com/package/@nightmare-nirvana/core

---

---

## Positioning Notes

**Strongest angles identified:**

1. The gap framing is the most accurate. "AI generates output. Nothing adversarially reviews it before execution." This is true, it is specific, and it does not require hype. Lead with it everywhere.

2. Middleware positioning is correct and important. This is not a prompt, not a wrapper, not an agent. It is middleware that sits between output and execution. That framing is precise and differentiates it from prompt engineering advice.

3. The verdict system is the most concrete and demo-able artifact. `accept / revise / block / needs_more_info` is something an engineer immediately understands how to branch on. Lead with this in technical contexts.

4. Pure functions / no global state is a real technical selling point for anyone building loops. Call it out explicitly for the HN audience.

5. MockAdapter enables zero-friction onboarding. No API key required to run the full pipeline. Leads can evaluate the interface before spending any money. Worth a dedicated mention in every channel.

**What to avoid:**

- Do not claim benchmark accuracy numbers without qualifying them as early-stage mock results.
- Do not say "revolutionary", "game-changing", or "AI safety" in a way that implies alignment research. This is operational middleware, not alignment work.
- Do not position against specific competitors. Position against the absence of the layer.

---

## Recommended First-Post Order

1. GitHub repo goes live first (it is the canonical reference everything else links to)
2. X/Twitter thread (highest velocity for initial dev discovery, links directly to GitHub)
3. Hacker News Show HN (technical depth, invite critique, drives quality early feedback)
4. Product Hunt (wider surface area, comes after HN gives it initial credibility)
5. LinkedIn / newsletter (slower channel, follow 24-48 hours after initial signal)
