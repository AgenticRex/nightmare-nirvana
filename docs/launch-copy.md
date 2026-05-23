# Launch Copy

All copy assets for the public release of Nightmare/Nirvana.

---

## GitHub Repo Description

One line, under 120 chars. Pick one.

1. Adversarial cognition middleware for AI agents. Nightmare attacks. Nirvana synthesizes. Gate before you execute.
2. Red-team middleware for AI agents: 7 adversarial passes, one structured verdict. Drop in before execution.
3. AI agent middleware that runs adversarial critique before your pipeline executes. Nightmare + Nirvana = Equilibrium.

---

## npm Package Description

One line, under 100 chars. For `package.json` description field.

1. Adversarial red-team middleware for AI agents. 7 attack modes, 4-verdict synthesis.
2. Run 7 adversarial passes on any AI output before execution. Structured verdict returned.
3. Gate AI agent outputs with adversarial critique and risk-adjusted synthesis before they execute.

---

## README One-liner Alternatives

Tagline under the project title.

1. Adversarial cognition middleware for AI agents.
2. Attack your AI output before it executes. Seven modes. Four verdicts.
3. Red-team layer for AI agents. Nightmare attacks. Nirvana synthesizes. Gate before execution.
4. Structured adversarial review for AI agent pipelines.
5. What runs between your AI output and your execution step.

---

## Short Launch Post (Twitter/X)

Under 280 chars. Two versions.

Version 1:

> Nightmare/Nirvana: adversarial cognition middleware for AI agents.
>
> Your agent generates a plan. Before it executes, Nightmare runs 7 attack passes. Nirvana synthesizes a verdict: accept, revise, block, or needs_more_info.
>
> pnpm add @nightmare-nirvana/core
>
> [github-url]

Version 2:

> AI agents execute outputs with no adversarial review layer. Nightmare/Nirvana fixes that.
>
> 7 adversarial modes. One structured verdict. Plug into any agent framework in ~10 minutes.
>
> pnpm add @nightmare-nirvana/core | [github-url]

---

## Longer Technical Launch Post

### Title Options

1. Nightmare/Nirvana: An Adversarial Review Layer for AI Agent Pipelines
2. What Runs Between Your AI Output and Your Execution Step
3. Adding a Red-Team Pass to AI Agents Before They Act

---

### Body

AI agents generate plans, recommendations, and decisions. In most systems, those outputs go directly to execution. There is no review step. There is no layer that asks whether the output is internally consistent, whether it relies on invisible assumptions, or whether it will fail under real conditions.

This is the problem Nightmare/Nirvana solves.

`@nightmare-nirvana/core` is a TypeScript middleware package. You pass it any AI-generated output. It runs seven adversarial passes against that output, then synthesizes a structured verdict.

The seven Nightmare modes are: `contradiction_check`, `assumption_attack`, `failure_simulation`, `hallucination_check`, `adversarial_actor`, `execution_fragility`, and `consequence_scan`. Each runs as a separate prompt pass through your configured model adapter. Results are aggregated, deduplicated, and forwarded to the Nirvana synthesis step.

Nirvana returns one of four verdicts: `accept`, `revise`, `block`, or `needs_more_info`. Each verdict carries a confidence score, a plain-text summary, specific mitigations, and a recommended next action. The caller branches on the verdict.

Integration takes about ten minutes. Install the package, configure an adapter (OpenAI, Anthropic, local, or mock), and drop in one function call:

```ts
import { runEquilibrium, AnthropicAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Automate invoice processing with an LLM",
    originalOutput: "Use GPT-4 to extract fields from PDFs and write to the database.",
    domain: "business",
    riskTolerance: "low",
  },
  { adapter: new AnthropicAdapter() }
);

if (result.nirvana.verdict === "block") {
  console.error(result.nirvana.blockedActions);
  return;
}

if (result.nirvana.verdict === "revise") {
  return result.nirvana.revisedRecommendation;
}

// accept: proceed
```

The system never throws on adapter or parsing failures. A failing mode emits a meta-risk and continues. You get a degraded but still structured output.

The adapter interface is minimal. Implementing a custom adapter for any model provider is straightforward.

GitHub: [github-url]
npm: [npm-url]

---

## Hacker News Launch Post

Title: "Show HN: Nightmare/Nirvana - adversarial cognition middleware for AI agents"

Body:

AI agent pipelines have a missing layer: adversarial review before execution. Most systems go directly from LLM output to action with no structured critique pass in between. Nightmare/Nirvana is middleware that fills that gap.

It works in two stages. Nightmare runs 7 structured passes against any AI-generated output: contradiction checking, assumption hunting, failure simulation, hallucination detection, adversarial actor modeling, execution fragility analysis, and consequence scanning. Each pass calls the model once via a swappable adapter (OpenAI, Anthropic, Ollama-compatible, or mock). Nirvana then synthesizes the full critique into a single structured verdict: accept, revise, block, or needs_more_info.

The result is an EquilibriumResult you can branch on in any agent pipeline. No global state, no singletons. Pure functions, composable, works in any loop.

Built this because I kept running AI-generated plans that looked solid until they hit reality. The hallucination checks and assumption attacks catch the class of failures that prompt tuning alone does not.

Looking for feedback on the adapter interface design and eval scenarios. Also interested in whether the 7-mode split is the right granularity or if some modes should be merged.

Repo: [github-url]

---

## Product Hunt Description

### Tagline Options

Under 60 chars.

1. Adversarial review layer for AI agent pipelines
2. Gate AI outputs before they execute. 7 modes, 4 verdicts.
3. Red-team middleware for AI agents. Open source, npm.

---

### Short Description

150-200 words.

AI agents generate plans and decisions that often go directly to execution. There is no standard layer that checks whether the output is internally consistent, makes hidden assumptions, or will fail under real-world conditions. Nightmare/Nirvana adds that layer.

The package runs seven structured adversarial passes against any AI-generated output: contradiction checking, assumption attack, failure simulation, hallucination detection, adversarial actor modeling, execution fragility analysis, and consequence scanning. These passes run through any model you configure via a simple adapter interface.

After the passes complete, a synthesis step returns one of four structured verdicts: accept, revise, block, or needs_more_info. Each verdict includes a confidence score, specific mitigations, blocked actions, and a recommended next action. Your agent branches on the verdict instead of executing blindly.

Free and open source. Install with `npm install @nightmare-nirvana/core` or `pnpm add @nightmare-nirvana/core`. Adapters for OpenAI, Anthropic, and Ollama-compatible local models are included. A deterministic mock adapter requires no API key. Integration takes about ten minutes.

---

## Key Differentiators

Five statements, one each.

1. Versus writing better prompts: better prompts improve the Dream layer output but do not add an adversarial review layer; Nightmare/Nirvana runs after the output exists and attacks it from seven independent angles before execution.

2. Versus using a validation library: schema validators check structure and types; Nightmare/Nirvana checks reasoning quality, hidden assumptions, internal contradictions, and execution fragility, which are semantic problems that structural validation cannot see.

3. Versus making a manual LLM call: a single manual critique call is one perspective with no enforced coverage; Nightmare runs seven targeted passes with structured output schemas, deduplication, and confidence tracking, then synthesizes them into a single actionable verdict.

4. Versus agent observability tools: observability records what happened after execution; Nightmare/Nirvana runs before execution and produces a verdict that gates whether execution proceeds at all.

5. Versus no review: AI-generated outputs carry hallucinations, unstated dependencies, and failure modes that only appear under real conditions; skipping review means those failures surface in production rather than at the gate.

---

## Suggested GitHub Topics

Ten tags for repository discoverability.

- ai-agents
- adversarial-ai
- red-team
- llm-middleware
- hallucination-detection
- ai-safety
- agent-framework
- risk-assessment
- typescript
- open-source
