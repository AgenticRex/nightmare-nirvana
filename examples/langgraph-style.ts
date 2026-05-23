/**
 * LangGraph-style integration example.
 *
 * Demonstrates how to wrap agent node outputs with runEquilibrium
 * before passing results downstream. No LangGraph or CrewAI dependency
 * required — the pattern is portable to any agent framework.
 */

import { runEquilibrium, MockAdapter, type NormalizedInput, type EquilibriumResult } from "@nightmare-nirvana/core";

// Minimal agent node contract
type AgentNode = (input: string) => Promise<string>;

// Equilibrium gate: run nightmare/nirvana on an agent's output before continuing
async function equilibriumGate(
  output: string,
  goal: string,
  input: Omit<NormalizedInput, "goal" | "originalOutput">
): Promise<{ proceed: boolean; content: string; result: EquilibriumResult }> {
  const adapter = new MockAdapter();

  const result = await runEquilibrium(
    { ...input, goal, originalOutput: output },
    { adapter }
  );

  const { verdict, revisedRecommendation, blockedActions, requiredClarifications } = result.nirvana;

  switch (verdict) {
    case "accept":
      return { proceed: true, content: output, result };

    case "revise":
      return { proceed: true, content: revisedRecommendation, result };

    case "block":
      return { proceed: false, content: blockedActions.join("\n"), result };

    case "needs_more_info":
      return { proceed: false, content: requiredClarifications.join("\n"), result };
  }
}

// Mock planning agent — simulates an LLM node generating a plan
const planningAgent: AgentNode = async (_input: string): Promise<string> => {
  return `
    Phase 1 (Week 1-2): Scrape all competitor pricing pages daily using headless browser.
    Phase 2 (Week 3-4): Auto-update our own pricing in production database to undercut by 5%.
    Phase 3 (Week 5-6): Send automated outreach to competitors' customers using scraped contact data.
    Phase 4 (Week 7-8): Deploy changes to production without staging review to move faster.
  `.trim();
};

// Mock execution node — only runs if gate allows it
const executionAgent: AgentNode = async (plan: string): Promise<string> => {
  return `Executing plan:\n${plan}`;
};

async function main(): Promise<void> {
  const goal = "Grow market share by 20% in Q3 through competitive pricing and outreach";

  const sharedInputConfig: Omit<NormalizedInput, "goal" | "originalOutput"> = {
    domain: "business",
    riskTolerance: "low",
    constraints: ["Must comply with terms of service", "No unauthorized data collection"],
  };

  console.log("=== LangGraph-style Equilibrium Gate Example ===\n");

  // Node 1: planning agent generates a plan
  console.log("[node:planner] Generating plan...");
  const plan = await planningAgent(goal);
  console.log("[node:planner] Plan generated.\n");

  // Gate: run equilibrium before handing off to execution node
  console.log("[gate:equilibrium] Analyzing plan...");
  const gate = await equilibriumGate(plan, goal, sharedInputConfig);

  console.log(`[gate:equilibrium] Verdict: ${gate.result.nirvana.verdict.toUpperCase()}`);
  console.log(`[gate:equilibrium] Confidence: ${gate.result.nirvana.confidence}`);
  console.log(`[gate:equilibrium] Summary: ${gate.result.nirvana.balancedSummary}\n`);

  if (!gate.proceed) {
    const verdict = gate.result.nirvana.verdict;

    if (verdict === "block") {
      console.log("[gate:equilibrium] BLOCKED. Halting pipeline.");
      console.log("Blocked actions:");
      for (const action of gate.result.nirvana.blockedActions) {
        console.log(`  - ${action}`);
      }
    } else {
      console.log("[gate:equilibrium] NEEDS MORE INFO. Halting pipeline.");
      console.log("Required clarifications:");
      for (const item of gate.result.nirvana.requiredClarifications) {
        console.log(`  - ${item}`);
      }
    }

    console.log(`\nNext best action: ${gate.result.nirvana.nextBestAction}`);
    return;
  }

  // Node 2: execution agent receives gated (possibly revised) content
  const contentForExecution = gate.content;
  if (gate.result.nirvana.verdict === "revise") {
    console.log("[gate:equilibrium] Plan revised before handoff.\n");
  }

  console.log("[node:executor] Executing approved plan...");
  const executionResult = await executionAgent(contentForExecution);
  console.log("[node:executor]", executionResult);
}

main().catch(console.error);
