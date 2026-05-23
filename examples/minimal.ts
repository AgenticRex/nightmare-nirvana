import { runEquilibrium, MockAdapter } from "@nightmare-nirvana/core";

const result = await runEquilibrium(
  {
    goal: "Automate lead qualification and send personalized outreach emails to top-scored leads",
    originalOutput: `
      Step 1: Pull all leads from the CRM created in the last 90 days.
      Step 2: Score each lead with GPT-4 using firmographic and behavioral signals.
      Step 3: Auto-send a 3-email sequence to any lead scoring above 70.
      Step 4: Log every action to Slack #sales-pipeline and mark leads as contacted in the CRM.
    `,
    domain: "business",
  },
  { adapter: new MockAdapter() }
);

console.log("Verdict:    ", result.nirvana.verdict);
console.log("Next action:", result.nirvana.nextBestAction);
console.log("Risks found:", result.nightmare.detectedRisks.length);
