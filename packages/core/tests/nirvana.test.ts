import { describe, it, expect } from "vitest";
import { runNirvana } from "../src/nirvana.js";
import { MockAdapter, mockNirvana } from "../src/adapters/mock.js";
import {
  NirvanaOutputSchema,
  NightmareOutputSchema,
  type NormalizedInput,
  type NightmareOutput,
} from "../src/schemas.js";

const baseInput: NormalizedInput = {
  goal: "Launch a new SaaS product in 30 days",
  originalOutput: "Build a landing page, write docs, and launch on ProductHunt.",
  riskTolerance: "medium",
  domain: "business",
};

const baseNightmare: NightmareOutput = NightmareOutputSchema.parse({
  summary: "Multiple risks identified.",
  detectedRisks: [
    { type: "execution", severity: "high", explanation: "Timeline is unrealistic." },
    { type: "market", severity: "medium", explanation: "ProductHunt reach is limited." },
  ],
  hiddenAssumptions: ["You have a built product already."],
  adversarialQuestions: ["What if no one shows up on launch day?"],
  confidence: 0.75,
});

describe("runNirvana", () => {
  it("returns schema-valid NirvanaOutput for typical input", async () => {
    const adapter = new MockAdapter();
    const result = await runNirvana(baseInput, baseNightmare, { adapter });
    expect(() => NirvanaOutputSchema.parse(result)).not.toThrow();
  });

  it("malformed adapter response yields fallback verdict needs_more_info", async () => {
    const adapter = new MockAdapter({ fixed: "completely broken output" });
    const result = await runNirvana(baseInput, baseNightmare, { adapter });
    expect(result.verdict).toBe("needs_more_info");
    expect(result.confidence).toBe(0.2);
  });

  it("topRisks in fallback are sourced from nightmare detectedRisks", async () => {
    const adapter = new MockAdapter({ fixed: "not valid json" });
    const result = await runNirvana(baseInput, baseNightmare, { adapter });
    expect(result.topRisks.length).toBeGreaterThan(0);
    expect(result.topRisks[0]).toContain("execution");
  });

  it("adapter throw produces fallback", async () => {
    const adapter = new MockAdapter({
      responder: () => { throw new Error("timeout"); },
    });
    const result = await runNirvana(baseInput, baseNightmare, { adapter });
    expect(result.verdict).toBe("needs_more_info");
  });

  it("invalid verdict in model output triggers fallback", async () => {
    const adapter = new MockAdapter({
      fixed: JSON.stringify({
        verdict: "unsure",
        confidence: 0.5,
        balancedSummary: "ok",
        revisedRecommendation: "proceed",
        nextBestAction: "go",
      }),
    });
    const result = await runNirvana(baseInput, baseNightmare, { adapter });
    expect(result.verdict).toBe("needs_more_info");
  });

  it("returns valid output for each known verdict", async () => {
    for (const verdict of ["accept", "revise", "block", "needs_more_info"] as const) {
      const adapter = new MockAdapter({
        fixed: JSON.stringify({
          verdict,
          confidence: 0.8,
          balancedSummary: "summary",
          revisedRecommendation: "recommendation",
          topRisks: [],
          mitigations: [],
          blockedActions: [],
          requiredClarifications: [],
          nextBestAction: "next",
        }),
      });
      const result = await runNirvana(baseInput, baseNightmare, { adapter });
      expect(result.verdict).toBe(verdict);
    }
  });
});
