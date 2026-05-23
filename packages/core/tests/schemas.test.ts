import { describe, it, expect } from "vitest";
import {
  NormalizedInputSchema,
  NightmareOutputSchema,
  NirvanaOutputSchema,
  NIGHTMARE_MODES,
} from "../src/schemas.js";

describe("NormalizedInputSchema", () => {
  it("rejects empty goal", () => {
    expect(() =>
      NormalizedInputSchema.parse({ goal: "", originalOutput: "some output" })
    ).toThrow();
  });

  it("rejects empty originalOutput", () => {
    expect(() =>
      NormalizedInputSchema.parse({ goal: "my goal", originalOutput: "" })
    ).toThrow();
  });

  it("applies default riskTolerance=medium", () => {
    const result = NormalizedInputSchema.parse({
      goal: "test",
      originalOutput: "output",
    });
    expect(result.riskTolerance).toBe("medium");
  });

  it("applies default domain=general", () => {
    const result = NormalizedInputSchema.parse({
      goal: "test",
      originalOutput: "output",
    });
    expect(result.domain).toBe("general");
  });

  it("accepts optional fields", () => {
    const result = NormalizedInputSchema.parse({
      goal: "test",
      originalOutput: "output",
      riskTolerance: "high",
      domain: "finance",
      constraints: ["budget < 10k"],
      sources: [{ title: "Source A", url: "https://example.com" }],
    });
    expect(result.riskTolerance).toBe("high");
    expect(result.domain).toBe("finance");
    expect(result.constraints).toHaveLength(1);
    expect(result.sources).toHaveLength(1);
  });
});

describe("NightmareOutputSchema", () => {
  it("fills array defaults when fields omitted", () => {
    const result = NightmareOutputSchema.parse({ summary: "test" });
    expect(result.detectedRisks).toEqual([]);
    expect(result.hiddenAssumptions).toEqual([]);
    expect(result.contradictions).toEqual([]);
    expect(result.failureModes).toEqual([]);
    expect(result.missingInformation).toEqual([]);
    expect(result.unsafeOrUnverifiedClaims).toEqual([]);
    expect(result.adversarialQuestions).toEqual([]);
    expect(result.confidence).toBe(0.5);
  });
});

describe("NirvanaOutputSchema", () => {
  it("requires verdict", () => {
    expect(() =>
      NirvanaOutputSchema.parse({
        confidence: 0.8,
        balancedSummary: "ok",
        revisedRecommendation: "proceed",
        nextBestAction: "go",
      })
    ).toThrow();
  });

  it("rejects unknown verdict", () => {
    expect(() =>
      NirvanaOutputSchema.parse({
        verdict: "maybe",
        confidence: 0.8,
        balancedSummary: "ok",
        revisedRecommendation: "proceed",
        nextBestAction: "go",
      })
    ).toThrow();
  });

  it("accepts all valid verdicts", () => {
    for (const verdict of ["accept", "revise", "block", "needs_more_info"] as const) {
      const result = NirvanaOutputSchema.parse({
        verdict,
        confidence: 0.5,
        balancedSummary: "ok",
        revisedRecommendation: "proceed",
        nextBestAction: "go",
      });
      expect(result.verdict).toBe(verdict);
    }
  });
});

describe("NIGHTMARE_MODES", () => {
  it("has exactly 7 entries", () => {
    expect(NIGHTMARE_MODES).toHaveLength(7);
  });

  it("contains all expected modes", () => {
    expect(NIGHTMARE_MODES).toContain("contradiction_check");
    expect(NIGHTMARE_MODES).toContain("assumption_attack");
    expect(NIGHTMARE_MODES).toContain("failure_simulation");
    expect(NIGHTMARE_MODES).toContain("hallucination_check");
    expect(NIGHTMARE_MODES).toContain("adversarial_actor");
    expect(NIGHTMARE_MODES).toContain("execution_fragility");
    expect(NIGHTMARE_MODES).toContain("consequence_scan");
  });
});
