# nightmare-nirvana

**Version:** 0.1.0 | **Package:** `@nightmare-nirvana/core` | **Stack:** TypeScript / pnpm workspace / Node 20+

## What

Adversarial cognition middleware for AI agents. Nightmare attacks agent output across 7 structured red-team passes. Nirvana synthesizes a risk-adjusted verdict: `accept`, `revise`, `block`, or `needs_more_info`. Drop it between any agent's output and its execution step.

## Quick Start

```bash
./setup.sh                              # First-time setup
pnpm -C packages/core test              # Run tests (no API key needed)
node packages/core/dist/cli.js          # Run CLI (after build)
```

## Commands

```bash
# Install
pnpm install                            # Install all workspace deps

# Build
pnpm build                              # Build all packages
pnpm -C packages/core build             # Build core only

# Test
pnpm -C packages/core test              # Run Vitest suite (MockAdapter, no API key)
pnpm -C packages/core test:watch        # Watch mode

# Type check / lint
pnpm typecheck                          # TypeScript noEmit across workspace
pnpm lint                               # Same (lint = tsc noEmit here)

# Evals
pnpm run evals                          # Run 15 adversarial scenarios (mock)
pnpm run evals -- --adapter openai      # Run with OpenAI
pnpm run evals -- --adapter anthropic   # Run with Anthropic

# CLI
nightmare-nirvana review ./input.json --adapter mock
nightmare-nirvana review ./input.json --adapter openai --json
nightmare-nirvana review ./input.json --modes contradiction_check,hallucination_check
```

## Architecture

```
nightmare-nirvana/
├── packages/core/              @nightmare-nirvana/core — the engine
│   └── src/
│       ├── nightmare.ts        7-mode adversarial analysis engine
│       ├── nirvana.ts          synthesis + verdict logic
│       ├── runner.ts           runEquilibrium orchestrator
│       ├── schemas.ts          Zod schemas for all I/O types
│       ├── cli.ts              nightmare-nirvana binary
│       ├── adapters/           OpenAI, Anthropic, local LLM, Mock
│       ├── prompts/            prompt builders per mode
│       ├── integrations/       LangGraph, Hermes, generic helpers
│       └── util/               JSON parsing, dedup
├── evals/                      adversarial scenario runner (15 scenarios)
├── examples/                   usage examples including agent-plan-review
├── apps/site/                  Next.js docs site
└── docs/                       adapter spec, architecture, quickstart
```

Agent output flows into Nightmare (7 parallel mode passes) then into Nirvana (synthesis). All functions return Zod-validated output and degrade gracefully on adapter or parse failure.

## Key Files

```
packages/core/src/nightmare.ts          runNightmare — adversarial engine
packages/core/src/nirvana.ts            runNirvana — synthesis
packages/core/src/runner.ts             runEquilibrium — full pipeline
packages/core/src/schemas.ts            all input/output Zod schemas
packages/core/src/cli.ts                CLI binary entry point
packages/core/src/adapters/mock.ts      MockAdapter — reference + test impl
packages/core/src/adapters/openai.ts    OpenAI adapter
packages/core/src/adapters/anthropic.ts Anthropic adapter
packages/core/src/adapters/local.ts     LocalLLM adapter (Ollama etc.)
evals/run.ts                            eval harness entry point
examples/basic.ts                       simplest runEquilibrium usage
examples/agent-plan-review.ts           agent middleware pattern
```

## Configuration

Adapters read credentials from environment variables. Copy the example and add keys for your chosen adapter:

```bash
cp packages/core/.env.example packages/core/.env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | For OpenAI adapter | `sk-...` |
| `ANTHROPIC_API_KEY` | For Anthropic adapter | `sk-ant-...` |
| `LOCAL_LLM_URL` | For local adapter | `http://localhost:11434` |

MockAdapter requires none of the above. The full test suite and evals default to mock.

## Nightmare Modes

`contradiction_check`, `assumption_attack`, `failure_simulation`, `hallucination_check`, `adversarial_actor`, `execution_fragility`, `consequence_scan`

Pass a `modes` array to run a subset.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Adding a mode: `schemas.ts` → `nightmarePrompts.ts` → register in `NIGHTMARE_PROMPT_BUILDERS`. Adding an adapter: implement `ModelAdapter` — see [docs/adapter-spec.md](docs/adapter-spec.md).
