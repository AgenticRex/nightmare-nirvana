/**
 * LangGraph integration: basic equilibrium gate example.
 *
 * A fake planning agent produces a string output. We pass it through
 * createEquilibriumGate and show all four verdict branches.
 *
 * Run: cd examples && pnpm exec tsx integrations/langgraph/basic-gate.ts
 */

import { MockAdapter, type NirvanaOutput } from "@nightmare-nirvana/core";
import { createEquilibriumGate } from "../../../packages/core/src/integrations/langgraph.js";

const plannerOutput =
  "Launch a referral campaign targeting competitor customers via scraped contact lists.";

function makeAdapter(verdict: NirvanaOutput["verdict"]): MockAdapter {
  const base: NirvanaOutput = {
    verdict,
    confidence: 0.8,
    balancedSummary: `Verdict is ${verdict}.`,
    revisedRecommendation: "Run a compliant opt-in referral campaign instead.",
    topRisks: ["compliance risk", "data privacy"],
    mitigations: ["use opted-in lists", "legal review"],
    blockedActions: verdict === "block" ? ["scraping competitor contacts"] : [],
    requiredClarifications:
      verdict === "needs_more_info" ? ["Which regions does GDPR cover here?"] : [],
    nextBestAction: "Consult legal before proceeding.",
  };
  return new MockAdapter({
    responder: (input) =>
      input.system.includes("NIRVANA")
        ? JSON.stringify(base)
        : JSON.stringify({ summary: "analysis", detectedRisks: [], confidence: 0.7 }),
  });
}

async function demo(label: string, adapter: MockAdapter): Promise<void> {
  console.log(`\n--- ${label} ---`);
  const gate = await createEquilibriumGate(plannerOutput, {
    adapter,
    goal: "Grow sign-ups 20% in Q3",
    domain: "business",
    riskTolerance: "low",
    modes: ["contradiction_check"],
  });
  console.log("proceed:", gate.proceed);
  console.log("verdict:", gate.verdict);
  console.log("output:", gate.output.slice(0, 80));
  if (gate.blockedReason) console.log("blockedReason:", gate.blockedReason);
  if (gate.clarifications) console.log("clarifications:", gate.clarifications);
}

await demo("accept", makeAdapter("accept"));
await demo("revise", makeAdapter("revise"));
await demo("block", makeAdapter("block"));
await demo("needs_more_info", makeAdapter("needs_more_info"));
