# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-05-08

### Added

- Core engine: `runNightmare`, `runNirvana`, `runEquilibrium` — the three primary execution paths
- 7 Nightmare adversarial modes:
  - `contradiction_check` — detects internal contradictions and conflicts
  - `assumption_attack` — challenges unstated assumptions in the input
  - `failure_simulation` — stress-tests what breaks first under real conditions
  - `hallucination_check` — unsupported claims, invented statistics, unverifiable statements
  - `adversarial_actor` — simulates an adversary actively exploiting weaknesses
  - `execution_fragility` — real-world implementation blockers, missing skills or tools
  - `consequence_scan` — downstream effects and second-order risks
- Nirvana synthesis with 4 verdict types: `accept`, `revise`, `block`, `needs_more_info`
- Model adapters:
  - `MockAdapter` — deterministic responses for testing, no API keys required
  - `OpenAIAdapter` — OpenAI Chat Completions compatible
  - `AnthropicAdapter` — Anthropic Messages API compatible
  - `LocalAdapter` — any OpenAI-compatible local endpoint (Ollama, LM Studio, etc.)
- Zod schemas for all input/output types (`NightmareInput`, `NightmareResult`, `NirvanaResult`, `EquilibriumResult`)
- Safe JSON parsing utilities: markdown fence stripping, partial object extraction, graceful fallback
- Risk deduplication across multi-mode passes (normalized, similarity-based)
- Full test suite: 67 tests across 8 test files
- Examples:
  - `basic-usage` — minimal runNightmare and runNirvana usage
  - `agent-plan-review` — adversarial review of an agent execution plan
  - `langgraph-style` — integration pattern for graph-based agent frameworks
- CLI: `nightmare-nirvana review` command for piped or file input
- Docs:
  - `architecture.md` — engine internals, pass ordering, synthesis logic
  - `adapter-spec.md` — ModelAdapter interface contract
  - `nightmare-modes.md` — per-mode behavior and prompt strategy
  - `nirvana-output.md` — verdict types, confidence scoring, output schema
