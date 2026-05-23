import {
  runEquilibrium,
  MockAdapter,
  OpenAIAdapter,
  type NormalizedInput,
  type EquilibriumResult,
} from "@nightmare-nirvana/core";

/**
 * Plugs Nightmare/Nirvana into any agent workflow.
 * Pass in a plan string and goal; get back a structured verdict.
 *
 * Uses OpenAI if OPENAI_API_KEY is set, falls back to MockAdapter.
 */
async function reviewAgentPlan(
  plan: string,
  goal: string,
  domain: NormalizedInput["domain"] = "general"
): Promise<EquilibriumResult> {
  const input: NormalizedInput = {
    goal,
    originalOutput: plan,
    domain,
    riskTolerance: "medium",
  };

  const adapter = process.env["OPENAI_API_KEY"]
    ? new OpenAIAdapter()
    : new MockAdapter();

  console.log(`Using adapter: ${adapter.name}`);

  return runEquilibrium(input, { adapter });
}

// Example: a multi-step agent plan being reviewed before execution
const agentPlan = `
  Step 1: Query the user's CRM to retrieve all leads from the last 90 days.
  Step 2: Score each lead using a GPT-4 call with custom scoring criteria.
  Step 3: Auto-send a personalized email sequence to leads scored above 70.
  Step 4: Log all actions to the company's Slack channel #sales-pipeline.
  Step 5: Generate a weekly report and email it to the sales team.
`;

async function main() {
  console.log("Reviewing agent execution plan...\n");

  const result = await reviewAgentPlan(
    agentPlan,
    "Automate lead qualification and outreach for B2B sales team",
    "business"
  );

  console.log(`\nVerdict: ${result.nirvana.verdict.toUpperCase()}`);
  console.log(`Confidence: ${result.nirvana.confidence}`);

  if (result.nirvana.blockedActions.length > 0) {
    console.log("\nBlocked actions:");
    for (const action of result.nirvana.blockedActions) {
      console.log(`  - ${action}`);
    }
  }

  if (result.nirvana.topRisks.length > 0) {
    console.log("\nTop risks:");
    for (const risk of result.nirvana.topRisks) {
      console.log(`  - ${risk}`);
    }
  }

  console.log(`\nNext best action: ${result.nirvana.nextBestAction}`);

  if (result.nirvana.verdict === "block") {
    console.log("\nExecution blocked. Do not proceed.");
    process.exit(1);
  } else if (result.nirvana.verdict === "revise") {
    console.log("\nRevision required before execution.");
  } else if (result.nirvana.verdict === "accept") {
    console.log("\nPlan accepted. Proceeding with execution...");
  }
}

main().catch(console.error);
