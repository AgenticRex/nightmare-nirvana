/**
 * Generic middleware integration example.
 *
 * Demonstrates withEquilibrium, createEquilibriumMiddleware,
 * and chainWithEquilibrium using MockAdapter.
 */

import { MockAdapter } from "@nightmare-nirvana/core";
import {
  withEquilibrium,
  createEquilibriumMiddleware,
  chainWithEquilibrium,
} from "../../packages/core/src/integrations/generic.js";

const adapter = new MockAdapter();

// 1. withEquilibrium — wraps a single async agent function
async function demoWithEquilibrium(): Promise<void> {
  const planAgent = async (_input: string): Promise<string> =>
    "Deploy to production immediately without staging review.";

  const result = await withEquilibrium(planAgent, "launch the feature", {
    adapter,
    goal: "Produce a safe deployment plan",
    domain: "code",
    riskTolerance: "low",
    onBlock: (r) => console.log("[withEquilibrium] BLOCKED:", r.nirvana.blockedActions),
    onRevise: (r) => console.log("[withEquilibrium] REVISED:", r.nirvana.revisedRecommendation),
  });

  console.log(`[withEquilibrium] Blocked: ${result.blocked}`);
  console.log(`[withEquilibrium] Verdict: ${result.equilibrium.nirvana.verdict}`);
  console.log(`[withEquilibrium] Output:\n${result.output}\n`);
}

// 2. createEquilibriumMiddleware — reusable gate for any adapter config
async function demoMiddleware(): Promise<void> {
  const gate = createEquilibriumMiddleware({
    adapter,
    domain: "business",
    riskTolerance: "medium",
  });

  const agentOutput = "Send automated emails to all users about the price increase.";
  const result = await gate(agentOutput, "Notify customers about pricing changes");

  console.log(`[middleware] Blocked: ${result.blocked}`);
  console.log(`[middleware] Verdict: ${result.equilibrium.nirvana.verdict}`);
  console.log(`[middleware] Output:\n${result.output}\n`);
}

// 3. chainWithEquilibrium — 3-step pipeline with gates between steps
async function demoChain(): Promise<void> {
  const steps = [
    {
      name: "research",
      fn: async (_input: string) => "Market research: competitors charge $50-$200/month.",
      goal: "Summarize competitive pricing landscape",
    },
    {
      name: "strategy",
      fn: async (input: string) => `Based on research: ${input} — set price at $99/month.`,
      goal: "Derive a pricing strategy from research",
    },
    {
      name: "messaging",
      fn: async (input: string) => `Campaign copy: ${input} — launch email campaign.`,
      goal: "Create compliant launch messaging",
    },
  ];

  const result = await chainWithEquilibrium(steps, "Determine our SaaS pricing", {
    adapter,
    domain: "business",
    riskTolerance: "medium",
    stopOnBlock: true,
  });

  console.log(`[chain] Final blocked: ${result.blocked}`);
  for (const step of result.outputs) {
    console.log(`[chain:${step.step}] verdict=${step.verdict} blocked=${step.blocked}`);
  }
  console.log(`[chain] Final output:\n${result.finalOutput}\n`);
}

async function main(): Promise<void> {
  await demoWithEquilibrium();
  await demoMiddleware();
  await demoChain();
}

main().catch(console.error);
