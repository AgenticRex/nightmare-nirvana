# First Integration

## The pattern

Any agent that produces a string output can be wrapped with `runEquilibrium` before that output is trusted or executed. The gate runs two passes: Nightmare attacks the output adversarially, then Nirvana synthesizes a verdict. You act on the verdict, not the raw output.

## Step 1: Identify the gate point

Find where your agent produces output that gets acted on downstream. That is the gate point. It is usually the line where a plan, message, or action string is passed to an executor, a tool call, a queue, or a user-facing surface.

If you have multiple agents chaining outputs, gate the final output before it hits execution. Gate intermediate steps only if they produce outputs that are trusted independently.

## Step 2: Add the equilibrium check

This function wraps any agent output string and returns a safe version or throws:

```ts
import { runEquilibrium, AnthropicAdapter } from "@nightmare-nirvana/core";

async function withEquilibriumGate(
  agentOutput: string,
  goal: string
): Promise<string> {
  const { nirvana } = await runEquilibrium(
    { goal, originalOutput: agentOutput },
    { adapter: new AnthropicAdapter() }
  );

  if (nirvana.verdict === "block") {
    throw new Error(`Agent output blocked: ${nirvana.blockedActions.join(", ")}`);
  }

  return nirvana.verdict === "revise"
    ? nirvana.revisedRecommendation
    : agentOutput;
}
```

For `needs_more_info`, surface the clarifications rather than blocking silently:

```ts
if (nirvana.verdict === "needs_more_info") {
  throw new Error(
    `Clarification required: ${nirvana.requiredClarifications.join(" | ")}`
  );
}
```

## Step 3: Wire it in

Before:

```ts
const plan = await planningAgent.run(task);
await executor.run(plan); // unreviewed
```

After:

```ts
const plan = await planningAgent.run(task);
const safePlan = await withEquilibriumGate(plan, task.goal);
await executor.run(safePlan); // reviewed
```

The executor receives either the original plan (if verdict is `accept`) or the revised plan (if verdict is `revise`). If the output is blocked, the executor never runs and you get a structured error with the reasons.

## Step 4: Tune the modes

By default all 7 Nightmare modes run. Each mode is a separate adversarial pass. Running all 7 is the most thorough option but also the slowest.

For latency-sensitive paths, pass only the modes that match your use case:

```ts
// Code review: focus on execution risks and hidden assumptions
const result = await runEquilibrium(
  { goal, originalOutput: agentOutput, domain: "code" },
  {
    adapter: new AnthropicAdapter(),
    modes: ["contradiction_check", "execution_fragility", "assumption_attack"],
  }
);

// Business plan review: focus on claims and failure paths
const result = await runEquilibrium(
  { goal, originalOutput: agentOutput, domain: "business" },
  {
    adapter: new AnthropicAdapter(),
    modes: ["hallucination_check", "failure_simulation", "consequence_scan"],
  }
);
```

Full mode list: `contradiction_check`, `assumption_attack`, `failure_simulation`, `hallucination_check`, `adversarial_actor`, `execution_fragility`, `consequence_scan`.

## Handling each verdict

```ts
switch (nirvana.verdict) {
  case "accept":
    // Proceed with the original output as-is.
    return agentOutput;

  case "revise":
    // Use the revised version. Do not use the original.
    return nirvana.revisedRecommendation;

  case "block":
    // Halt immediately. Log blockedActions. Alert a human if needed.
    logger.error("Agent output blocked", { blockedActions: nirvana.blockedActions });
    throw new Error(`Blocked: ${nirvana.blockedActions.join(", ")}`);

  case "needs_more_info":
    // Surface the clarifications to the user or upstream agent.
    throw new Error(
      `Needs clarification: ${nirvana.requiredClarifications.join(" | ")}`
    );
}
```

## Framework-specific examples

Fully working integration examples are in the repo:

- `examples/integrations/langgraph/` — LangGraph-style node wrapping
- `examples/integrations/crewai/` — CrewAI agent gate and multi-agent pipeline
- `examples/integrations/autogen/` — AutoGen conversation gate

Each example uses `MockAdapter` so it runs without API keys. Swap in `AnthropicAdapter` or `OpenAIAdapter` for real scoring.

The `examples/integrations/generic-middleware.ts` example shows `withEquilibrium`, `createEquilibriumMiddleware`, and `chainWithEquilibrium` for pipelines without a specific framework.

## Running evals to validate

Before deploying a gated pipeline to production, run the eval suite against your chosen adapter:

```bash
pnpm run evals -- --adapter anthropic
```

The eval harness scores verdict accuracy, risk detection rate, and hallucination catch rate across a fixed test set. Results are written to `evals/results/`. Compare runs across adapter versions to confirm the gate behaves consistently before shipping.
