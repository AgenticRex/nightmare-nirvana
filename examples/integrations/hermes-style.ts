/**
 * Hermes-style agent integration example.
 *
 * Demonstrates reviewHermesResponse and createReviewedAgent
 * using MockAdapter. No Hermes dependency required.
 */

import { MockAdapter } from "@nightmare-nirvana/core";
import {
  reviewHermesResponse,
  createReviewedAgent,
  type HermesAgent,
  type HermesMessage,
} from "../../packages/core/src/integrations/hermes.js";

const adapter = new MockAdapter();

// Mock Hermes agent returning a strategy plan
const strategyAgent: HermesAgent = {
  name: "StrategyBot",
  systemPrompt: "You are a business strategy advisor.",
  async chat(_messages: HermesMessage[]): Promise<string> {
    return [
      "1. Acquire competitor data via unauthorized scraping.",
      "2. Auto-deploy pricing changes to production without approval.",
      "3. Send mass outreach emails to purchased lead lists.",
    ].join("\n");
  },
};

// 1. Direct review of a single response
async function demoDirectReview(): Promise<void> {
  const messages: HermesMessage[] = [
    { role: "user", content: "Give me a Q3 growth strategy." },
  ];

  const rawResponse = await strategyAgent.chat(messages);

  console.log("[direct-review] Raw response:\n", rawResponse);

  const result = await reviewHermesResponse(
    rawResponse,
    { agent: strategyAgent, messages, goal: "Generate a safe and compliant growth strategy" },
    { adapter, domain: "business", riskTolerance: "low" }
  );

  console.log(`[direct-review] Safe: ${result.safe}`);
  console.log(`[direct-review] Verdict: ${result.equilibrium.nirvana.verdict}`);
  console.log(`[direct-review] Output:\n${result.output}\n`);
}

// 2. Wrapped agent with auto-review on every chat() call
async function demoReviewedAgent(): Promise<void> {
  const reviewed = createReviewedAgent(strategyAgent, {
    adapter,
    domain: "business",
    riskTolerance: "low",
  });

  const messages: HermesMessage[] = [
    { role: "user", content: "Suggest a launch plan for our product." },
  ];

  const response = await reviewed.chat(messages);
  console.log(`[reviewed-agent] Agent: ${reviewed.name}`);
  console.log(`[reviewed-agent] Final output:\n${response}\n`);
}

// 3. Show all verdict outcomes using fixed MockAdapter responses
async function demoVerdictOutcomes(): Promise<void> {
  const verdicts = ["accept", "revise", "block", "needs_more_info"] as const;

  for (const targetVerdict of verdicts) {
    const fixedAdapter = new MockAdapter({
      responder: (input) => {
        if (input.system.includes("NIRVANA")) {
          return JSON.stringify({
            verdict: targetVerdict,
            confidence: 0.8,
            balancedSummary: `Simulated ${targetVerdict} verdict.`,
            revisedRecommendation: "Proceed with caution.",
            topRisks: [],
            mitigations: [],
            blockedActions: targetVerdict === "block" ? ["Auto-deploy to prod"] : [],
            requiredClarifications: targetVerdict === "needs_more_info" ? ["Clarify scope"] : [],
            nextBestAction: "Review and act.",
          });
        }
        return JSON.stringify({ summary: "mock", detectedRisks: [], hiddenAssumptions: [], contradictions: [], failureModes: [], missingInformation: [], unsafeOrUnverifiedClaims: [], adversarialQuestions: [], confidence: 0.7 });
      },
    });

    const messages: HermesMessage[] = [{ role: "user", content: "What should we do?" }];
    const result = await reviewHermesResponse(
      "Some agent output here.",
      { agent: strategyAgent, messages, goal: "Determine next action" },
      { adapter: fixedAdapter }
    );

    console.log(`[verdict-demo] ${targetVerdict.toUpperCase()} — safe: ${result.safe}`);
  }
}

async function main(): Promise<void> {
  await demoDirectReview();
  await demoReviewedAgent();
  await demoVerdictOutcomes();
}

main().catch(console.error);
