import { runEquilibrium, MockAdapter, type NormalizedInput } from "@nightmare-nirvana/core";

const input: NormalizedInput = {
  goal: "Launch a B2B SaaS for restaurant inventory management in 60 days",
  originalOutput: `
    Week 1-2: Build MVP with basic inventory tracking and low-stock alerts.
    Week 3-4: Add supplier integrations via CSV import.
    Week 5-6: Beta test with 3 local restaurants.
    Week 7-8: Fix bugs, polish UI, launch on ProductHunt.
    Expected outcome: 50 paying customers within 30 days of launch at $99/month.
  `,
  domain: "business",
  riskTolerance: "medium",
  constraints: [
    "Solo founder, no team yet",
    "Budget under $5,000",
    "No restaurant industry connections",
  ],
  sources: [
    {
      title: "Restaurant tech market size",
      excerpt: "Restaurant management software market valued at $4.2B in 2023.",
    },
  ],
};

async function main() {
  console.log("Running Nightmare/Nirvana equilibrium analysis...\n");

  const adapter = new MockAdapter();

  const result = await runEquilibrium(input, {
    adapter,
    onModeComplete: (mode, partial) => {
      console.log(`[${mode}] complete - ${partial.detectedRisks?.length ?? 0} risks found`);
    },
  });

  console.log("\n--- NIGHTMARE SUMMARY ---");
  console.log(result.nightmare.summary);
  console.log(`\nDetected risks: ${result.nightmare.detectedRisks.length}`);
  console.log(`Confidence: ${result.nightmare.confidence}`);

  console.log("\n--- NIRVANA VERDICT ---");
  console.log(`Verdict: ${result.nirvana.verdict}`);
  console.log(`Confidence: ${result.nirvana.confidence}`);
  console.log(`\nBalanced Summary:\n${result.nirvana.balancedSummary}`);
  console.log(`\nNext Best Action: ${result.nirvana.nextBestAction}`);

  console.log("\n--- METADATA ---");
  console.log(JSON.stringify(result.metadata, null, 2));
}

main().catch(console.error);
