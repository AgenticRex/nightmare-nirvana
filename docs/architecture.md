# Architecture

## Vision

Nightmare/Nirvana adds two missing cognitive layers to AI agent systems.

Most AI systems already operate with what we call the Dream layer: ideation, planning, memory synthesis, and optimistic execution path generation. Dreams are useful but brittle. They hallucinate, miss failure modes, carry hidden assumptions, and overestimate their own reliability.

This project adds:

1. Nightmare: an adversarial red-team engine that attacks Dream outputs before they are trusted or executed.
2. Nirvana: a synthesis engine that finds the stable, risk-adjusted path between optimism and adversarial critique.

## Three-Layer Cognition

```
[Dream]    Original AI output — plan, answer, recommendation, workflow
    |
    v
[Nightmare] Adversarial attack across 7 mode passes
    |
    v
[Nirvana]  Synthesis: preserve upside, remove overreactions, produce verdict
    |
    v
[Output]   EquilibriumResult — structured, consumable by any downstream system
```

## Pipeline Diagram

```
Input (NormalizedInput)
  |
  +--> runNightmare()
  |      |
  |      +--> contradiction_check prompt -> adapter.complete() -> safeParseJson -> NightmarePartial
  |      +--> assumption_attack prompt  -> adapter.complete() -> safeParseJson -> NightmarePartial
  |      +--> failure_simulation        -> ...
  |      +--> hallucination_check       -> ...
  |      +--> adversarial_actor         -> ...
  |      +--> execution_fragility       -> ...
  |      +--> consequence_scan          -> ...
  |      |
  |      +--> aggregate + dedupe -> NightmareOutput
  |
  +--> runNirvana(NightmareOutput)
         |
         +--> nirvana prompt -> adapter.complete() -> safeParseJson -> NirvanaOutput
         |
         +--> NirvanaOutput (with fallback on parse failure)
  |
  +--> EquilibriumResult { input, nightmare, nirvana, metadata }
```

## Module Map

```
src/
  schemas.ts           All Zod schemas and inferred types. Single source of truth.
  nightmare.ts         runNightmare: sequential mode execution, aggregation
  nirvana.ts           runNirvana: synthesis from nightmare output
  runner.ts            runEquilibrium: orchestrates nightmare + nirvana
  reporter.ts          formatReport: plain-text report formatter for CLI output
  cli.ts               nightmare-nirvana binary entry point
  index.ts             Public re-exports
  adapters/
    base.ts            ModelAdapter interface
    mock.ts            Deterministic test adapter
    openai.ts          OpenAI adapter
    anthropic.ts       Anthropic adapter
    local.ts           Ollama-compatible local adapter
  prompts/
    nightmarePrompts.ts  Per-mode prompt builders + registry
    nirvanaPrompts.ts    Nirvana synthesis prompt builder
  util/
    safeJson.ts        Robust JSON parsing with fallback
    dedupe.ts          String and risk deduplication
```

## Data Flow Per Call

1. Caller provides `NormalizedInput` (validated by Zod on entry).
2. `runNightmare` iterates over modes, calling adapter once per mode.
3. Each adapter response is parsed with `safeParseJson` (never throws).
4. Valid partials are merged into the aggregator. Failures produce meta-risks.
5. Aggregated arrays are deduped. Confidence is averaged.
6. `runNirvana` receives the full `NightmareOutput` and builds a synthesis prompt.
7. Single adapter call. Response parsed with `safeParseJson`. Falls back to degraded verdict on failure.
8. `runEquilibrium` assembles the final `EquilibriumResult` with metadata.

## Failure Modes and Degraded Outputs

The system never throws to the caller for adapter or parsing failures. It degrades gracefully:

- Adapter throws on one mode: that mode emits a `meta.adapter_failure` risk. Other modes continue.
- Adapter returns malformed JSON on one mode: `meta.parse_failure` risk. Other modes continue.
- All modes fail: returns `confidence: 0` with summary explaining total failure.
- Nirvana parse fails: returns `needs_more_info` verdict with topRisks sourced from Nightmare output.

The only case where the function throws is invalid `NormalizedInput` (caller bug).

## Extension Points

Adding a new Nightmare mode requires three changes:
1. Append to `NIGHTMARE_MODES` in `schemas.ts`.
2. Add a prompt builder function in `nightmarePrompts.ts`.
3. Register it in `NIGHTMARE_PROMPT_BUILDERS`.

Adding a new model adapter requires one change: implement `ModelAdapter` from `adapters/base.ts` and export it from `index.ts`.

## State

None. All functions are pure given the adapter. No global state, no singletons, no module-level caches. This is non-negotiable for middleware that runs inside agent loops.
