# LangGraph Integration Pattern

Shows how to use the nightmare-nirvana equilibrium gate as a safety layer between LangGraph-style agent nodes. No LangGraph dependency required.

## What this shows

- `basic-gate.ts`: one fake agent output passed through `createEquilibriumGate`, all four verdict branches demonstrated
- `plan-review.ts`: a two-node pipeline (research → planning) where each node's output is gated before forwarding; `withEquilibriumGate` wraps the first node, `createEquilibriumGate` is called directly after the second

## How to run

From the repo root:

```sh
cd examples && pnpm exec tsx integrations/langgraph/basic-gate.ts
cd examples && pnpm exec tsx integrations/langgraph/plan-review.ts
```

## Pattern explanation

The equilibrium gate sits between nodes in a graph. Each node produces an output string. Before that string reaches the next node, it runs through the full nightmare/nirvana pipeline and returns a structured verdict:

```
GraphNode A
  └─ run(input) → { output }
       └─ createEquilibriumGate(output, options)
            ├─ accept         → proceed=true,  output=original
            ├─ revise         → proceed=true,  output=revisedRecommendation
            ├─ block          → proceed=false, output=original, blockedReason=...
            └─ needs_more_info → proceed=false, output=original, clarifications=[...]
                 └─ (next node receives gate.output if proceed=true)
```

## Key functions

### `createEquilibriumGate(agentOutput, options)`

Runs the equilibrium pipeline on a string and returns an `EquilibriumGateResult` with `proceed`, `output`, `verdict`, and the full `result`. Import from `@nightmare-nirvana/core/integrations/langgraph`.

### `withEquilibriumGate(node, options)`

Wraps any `GraphNode<TInput, TOutput>` (where `TOutput` has an `output: string` field) and returns a new node whose output includes an `equilibrium` field. The wrapped node resolves in all cases; inspect `equilibrium.proceed` to decide whether to continue the pipeline.

## Note: no LangGraph dependency required

These utilities are pure TypeScript. They implement the graph node pattern as a simple interface. You can drop them into any agent framework that passes string outputs between steps.

Replace `MockAdapter` with `OpenAIAdapter` or `AnthropicAdapter` from `@nightmare-nirvana/core` to use a live model.
