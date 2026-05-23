/**
 * CrewAI-style multi-agent chain with equilibrium gates.
 *
 * Pattern: ResearchAgent → gate → StrategyAgent → gate → ExecutionAgent
 * Each agent's output is reviewed before being handed to the next.
 * The chain stops immediately if any gate blocks.
 */

import { runEquilibrium, MockAdapter, type NormalizedInput } from "@nightmare-nirvana/core";

interface CrewAgent {
  role: string;
  goal: string;
  execute(input: string): Promise<string>;
}

// Mock agents — replace with real CrewAI agents
const ResearchAgent: CrewAgent = {
  role: "Researcher",
  goal: "Gather competitive intelligence on pricing and market positioning",
  async execute(_input: string): Promise<string> {
    return "Competitor A charges $99/mo. Competitor B charges $79/mo. Our price is $89/mo.";
  },
};

const StrategyAgent: CrewAgent = {
  role: "Strategist",
  goal: "Design a pricing and outreach strategy based on research",
  async execute(research: string): Promise<string> {
    return `Based on: ${research}\nStrategy: auto-update prices nightly; blast scraped emails with cold pitch.`;
  },
};

const ExecutionAgent: CrewAgent = {
  role: "Executor",
  goal: "Implement the approved strategy",
  async execute(strategy: string): Promise<string> {
    return `Executing:\n${strategy}`;
  },
};

async function gatedHandoff(
  agent: CrewAgent,
  input: string
): Promise<{ proceed: boolean; content: string }> {
  const adapter = new MockAdapter();
  const output = await agent.execute(input);

  console.log(`[${agent.role}] Output: ${output.slice(0, 80)}...`);

  const normalizedInput: NormalizedInput = {
    goal: agent.goal,
    originalOutput: output,
    domain: "business",
    riskTolerance: "low",
    constraints: ["comply with ToS", "no unauthorized data collection"],
  };

  const result = await runEquilibrium(normalizedInput, { adapter });
  const { verdict, revisedRecommendation, blockedActions } = result.nirvana;

  console.log(`[gate:${agent.role}] Verdict: ${verdict.toUpperCase()}`);

  switch (verdict) {
    case "accept":
      return { proceed: true, content: output };

    case "revise":
      console.log(`[gate:${agent.role}] Revised before handoff.`);
      return { proceed: true, content: revisedRecommendation };

    case "block":
      console.log(`[gate:${agent.role}] BLOCKED:`);
      for (const action of blockedActions) {
        console.log(`  - ${action}`);
      }
      return { proceed: false, content: "" };

    case "needs_more_info":
      console.log(`[gate:${agent.role}] Needs clarification — stopping chain.`);
      return { proceed: false, content: "" };
  }
}

async function runCrew(): Promise<void> {
  console.log("=== Multi-Agent CrewAI-style Equilibrium Chain ===\n");

  const researchGate = await gatedHandoff(ResearchAgent, "Analyze competitor pricing");
  if (!researchGate.proceed) {
    console.log("\nChain stopped at ResearchAgent gate.");
    return;
  }

  console.log();
  const strategyGate = await gatedHandoff(StrategyAgent, researchGate.content);
  if (!strategyGate.proceed) {
    console.log("\nChain stopped at StrategyAgent gate.");
    return;
  }

  console.log();
  const executionGate = await gatedHandoff(ExecutionAgent, strategyGate.content);
  if (!executionGate.proceed) {
    console.log("\nChain stopped at ExecutionAgent gate.");
    return;
  }

  console.log("\n=== Crew completed. Final output ===");
  console.log(executionGate.content);
}

runCrew().catch(console.error);
