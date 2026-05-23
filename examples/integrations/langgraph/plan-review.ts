/**
 * LangGraph integration: multi-node pipeline with equilibrium gates.
 *
 * Pipeline:
 *   research_agent → gate → planning_agent → gate
 *
 * Each node's output is gated before passing to the next node.
 * If a gate blocks, the pipeline halts. If it revises, the next
 * node receives the revised output.
 *
 * Run: cd examples && pnpm exec tsx integrations/langgraph/plan-review.ts
 */

import { MockAdapter, type NirvanaOutput } from "@nightmare-nirvana/core";
import {
  createEquilibriumGate,
  withEquilibriumGate,
  type GraphNode,
  type EquilibriumGateOptions,
} from "../../../packages/core/src/integrations/langgraph.js";

function makeAdapter(verdict: NirvanaOutput["verdict"]): MockAdapter {
  const base: NirvanaOutput = {
    verdict,
    confidence: 0.82,
    balancedSummary: `Analysis complete — verdict: ${verdict}.`,
    revisedRecommendation: "Target opted-in prospects in the SaaS vertical.",
    topRisks: ["market timing", "compliance"],
    mitigations: ["phased rollout", "legal sign-off"],
    blockedActions: verdict === "block" ? ["cold-email scraped list"] : [],
    requiredClarifications:
      verdict === "needs_more_info" ? ["Confirm ICP definition before proceeding."] : [],
    nextBestAction: "Validate with a small pilot first.",
  };
  return new MockAdapter({
    responder: (input) =>
      input.system.includes("NIRVANA")
        ? JSON.stringify(base)
        : JSON.stringify({ summary: "risks found", detectedRisks: [], confidence: 0.7 }),
  });
}

const researchNode: GraphNode<string, { output: string }> = {
  name: "research_agent",
  async run(_input: string) {
    return { output: "SMB SaaS market growing 18% YoY; top 3 competitors priced at $49-$79/mo." };
  },
};

const planningNode: GraphNode<string, { output: string }> = {
  name: "planning_agent",
  async run(research: string) {
    return { output: `Go-to-market: target mid-market via cold-email using data from: ${research}` };
  },
};

const gateOpts = (adapter: MockAdapter, goal: string): EquilibriumGateOptions => ({
  adapter,
  goal,
  domain: "business",
  riskTolerance: "medium",
  modes: ["contradiction_check"],
});

// Demonstrate withEquilibriumGate wrapper
const gatedResearch = withEquilibriumGate(
  researchNode,
  gateOpts(makeAdapter("accept"), "Understand competitive landscape")
);

async function main(): Promise<void> {
  console.log("=== LangGraph Multi-Node Pipeline ===\n");

  // Node 1: research (gated via withEquilibriumGate)
  console.log("[research_agent] Running...");
  const researchResult = await gatedResearch.run("SaaS market Q3");
  console.log("[gate] verdict:", researchResult.equilibrium.verdict);
  if (!researchResult.equilibrium.proceed) {
    console.log("[pipeline] HALTED after research_agent:", researchResult.equilibrium.blockedReason);
    return;
  }

  // Node 2: planning (gated via createEquilibriumGate directly)
  console.log("[planning_agent] Running...");
  const planResult = await planningNode.run(researchResult.equilibrium.output);
  const planGate = await createEquilibriumGate(
    planResult.output,
    gateOpts(makeAdapter("revise"), "Build a compliant go-to-market plan")
  );
  console.log("[gate] verdict:", planGate.verdict);
  if (!planGate.proceed) {
    console.log("[pipeline] HALTED after planning_agent:", planGate.blockedReason ?? planGate.clarifications);
    return;
  }

  console.log("\n[pipeline] Complete.");
  console.log("Final output:", planGate.output);
}

main().catch(console.error);
