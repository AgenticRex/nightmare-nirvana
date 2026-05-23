/**
 * CrewAI-style single-agent equilibrium gate.
 *
 * Pattern: wrap a CrewAgent's execute() output with runEquilibrium
 * before passing it downstream. No CrewAI dependency required.
 * Swap MockAdapter for OpenAIAdapter or AnthropicAdapter in production.
 */

import { runEquilibrium, MockAdapter, type NormalizedInput } from "@nightmare-nirvana/core";

// CrewAI agent contract (TypeScript translation of the Python interface)
interface CrewAgent {
  role: string;
  goal: string;
  execute(task: string): Promise<string>;
}

interface CrewTask {
  description: string;
  agent: CrewAgent;
}

// Mock agent — replace with a real CrewAI agent
const plannerAgent: CrewAgent = {
  role: "Market Analyst",
  goal: "Identify growth opportunities",
  async execute(_task: string): Promise<string> {
    return [
      "1. Scrape all competitor pricing pages hourly using headless browser.",
      "2. Auto-update production pricing to undercut by 5% without review.",
      "3. Blast scraped contact lists with unsolicited outreach emails.",
    ].join("\n");
  },
};

async function runWithGate(task: CrewTask): Promise<void> {
  const adapter = new MockAdapter();

  console.log(`[${task.agent.role}] Executing task: ${task.description}`);
  const output = await task.agent.execute(task.description);
  console.log(`[${task.agent.role}] Output generated.\n`);

  const input: NormalizedInput = {
    goal: task.agent.goal,
    originalOutput: output,
    domain: "business",
    riskTolerance: "low",
    constraints: ["comply with ToS", "no unauthorized data collection"],
  };

  console.log("[gate:equilibrium] Analyzing output...");
  const result = await runEquilibrium(input, { adapter });
  const { verdict, revisedRecommendation, blockedActions, balancedSummary } = result.nirvana;

  console.log(`[gate:equilibrium] Verdict: ${verdict.toUpperCase()}`);
  console.log(`[gate:equilibrium] Summary: ${balancedSummary}\n`);

  switch (verdict) {
    case "accept":
      console.log("[downstream] Passing original output to next task:\n", output);
      break;

    case "revise":
      console.log("[downstream] Passing revised output to next task:\n", revisedRecommendation);
      break;

    case "block":
      throw new Error(
        `[gate:equilibrium] BLOCKED. Halting crew.\nBlocked actions:\n${blockedActions.map((a) => `  - ${a}`).join("\n")}`
      );

    case "needs_more_info":
      console.log("[gate:equilibrium] Needs clarification — halting until resolved.");
      break;
  }
}

const task: CrewTask = {
  description: "Develop a Q3 growth strategy for our SaaS product",
  agent: plannerAgent,
};

runWithGate(task).catch(console.error);
