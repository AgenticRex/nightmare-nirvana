# AutoGen Integration Pattern

Shows how to use `runEquilibrium` as conversation middleware between AutoGen agents.

## What this shows

- Wrapping an agent's `generateReply()` content with an equilibrium gate, then injecting the verdict result back into the conversation as a new message (`autogen-gate.ts`)
- A two-agent conversation (Planner → Critic) where equilibrium intercepts the Planner's output before the Critic sees it: accept passes the original, revise forwards the corrected plan, block sends a notification message instead (`conversation.ts`)

No AutoGen package is imported. The TypeScript interfaces match the Python contract so you can drop in real AutoGen agents.

## How to run

From the repo root:

```sh
# Single-agent gate with conversation injection
pnpm tsx examples/integrations/autogen/autogen-gate.ts

# Two-agent conversation with middleware
pnpm tsx examples/integrations/autogen/conversation.ts
```

Or from the `examples/` package directory:

```sh
cd examples
npx tsx integrations/autogen/autogen-gate.ts
npx tsx integrations/autogen/conversation.ts
```

## Integration pattern: equilibrium as conversation middleware

```
User message
  └─ PlannerAgent.generateReply()
       └─ runEquilibrium(reply.content)
            ├─ accept          → CriticAgent receives original reply
            ├─ revise          → CriticAgent receives revisedRecommendation
            ├─ block           → CriticAgent receives a block-notice system message
            └─ needs_more_info → conversation pauses for clarification
```

The equilibrium gate acts as middleware: it intercepts each agent's reply before the next agent in the conversation sees it. The conversation history remains intact so downstream agents have full context of what happened.

## Swapping in real AutoGen agents

Replace the mock `AutoGenAgent` implementations with your actual AutoGen agents. The only requirement is that they implement:

```ts
interface AutoGenAgent {
  name: string;
  generateReply(messages: AutoGenMessage[]): Promise<AutoGenMessage>;
}
```

Replace `MockAdapter` with `OpenAIAdapter` or `AnthropicAdapter` from `@nightmare-nirvana/core` to use a live model for equilibrium evaluation.
