# CrewAI Integration Pattern

Shows how to use `runEquilibrium` as a safety gate between CrewAI agents.

## What this shows

- Wrapping a single agent's `execute()` output with an equilibrium gate before passing it downstream (`crew-gate.ts`)
- Chaining three agents (Research → Strategy → Execution) where each handoff is gated — the chain stops if any gate blocks (`multi-agent.ts`)
- Verdict branching: `accept` passes the original output, `revise` substitutes the revised recommendation, `block` throws and halts the crew

No CrewAI package is imported. The TypeScript interfaces match the Python contract so you can drop in real CrewAI agents.

## How to run

From the repo root:

```sh
# Single-agent gate
pnpm tsx examples/integrations/crewai/crew-gate.ts

# Three-agent chain
pnpm tsx examples/integrations/crewai/multi-agent.ts
```

Or from the `examples/` package directory:

```sh
cd examples
npx tsx integrations/crewai/crew-gate.ts
npx tsx integrations/crewai/multi-agent.ts
```

## Integration pattern

```
CrewTask
  └─ agent.execute(task)
       └─ runEquilibrium(output)
            ├─ accept   → pass output to next CrewTask
            ├─ revise   → pass revisedRecommendation to next CrewTask
            ├─ block    → throw / halt crew
            └─ needs_more_info → pause for clarification
```

The gate sits between any two crew tasks. It runs the full nightmare/nirvana pipeline and returns a structured verdict before the next agent sees any content.

## Swapping in real CrewAI agents

Replace the mock `CrewAgent` implementations with your actual CrewAI agents. The only requirement is that they implement:

```ts
interface CrewAgent {
  role: string;
  goal: string;
  execute(task: string): Promise<string>;
}
```

Replace `MockAdapter` with `OpenAIAdapter` or `AnthropicAdapter` from `@nightmare-nirvana/core` to use a live model for equilibrium evaluation.
