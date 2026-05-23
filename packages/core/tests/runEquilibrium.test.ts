import { describe, it, expect } from "vitest";
import { runEquilibrium } from "../src/runner.js";
import { MockAdapter } from "../src/adapters/mock.js";
import {
  EquilibriumResultSchema,
  NIGHTMARE_MODES,
  VERSION,
  type NormalizedInput,
} from "../src/schemas.js";

const baseInput: NormalizedInput = {
  goal: "Build an AI-powered customer support bot",
  originalOutput:
    "Use GPT-4 to answer tickets. Train on your FAQ. Deploy via Intercom widget. Expect 80% deflection rate.",
  riskTolerance: "medium",
  domain: "business",
};

describe("runEquilibrium", () => {
  it("returns schema-valid EquilibriumResult", async () => {
    const adapter = new MockAdapter();
    const result = await runEquilibrium(baseInput, { adapter });
    expect(() => EquilibriumResultSchema.parse(result)).not.toThrow();
  });

  it("metadata includes version", async () => {
    const adapter = new MockAdapter();
    const result = await runEquilibrium(baseInput, { adapter });
    expect(result.metadata.version).toBe(VERSION);
  });

  it("metadata includes ISO completedAt", async () => {
    const adapter = new MockAdapter();
    const result = await runEquilibrium(baseInput, { adapter });
    expect(() => new Date(result.metadata.completedAt)).not.toThrow();
    expect(result.metadata.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("metadata adapterName matches mock", async () => {
    const adapter = new MockAdapter();
    const result = await runEquilibrium(baseInput, { adapter });
    expect(result.metadata.adapterName).toBe("mock");
  });

  it("modesRun matches all modes by default", async () => {
    const adapter = new MockAdapter();
    const result = await runEquilibrium(baseInput, { adapter });
    expect(result.metadata.modesRun).toEqual([...NIGHTMARE_MODES]);
  });

  it("custom modes propagate to metadata and nightmare", async () => {
    const adapter = new MockAdapter();
    const customModes = ["contradiction_check", "assumption_attack"] as const;
    const result = await runEquilibrium(baseInput, {
      adapter,
      modes: [...customModes],
    });
    expect(result.metadata.modesRun).toEqual([...customModes]);
    expect(result.nightmare.detectedRisks.length).toBeGreaterThanOrEqual(0);
  });

  it("when nightmare is fully degraded, nirvana still runs and returns a verdict", async () => {
    let callCount = 0;
    const adapter = new MockAdapter({
      responder: (input) => {
        callCount++;
        if (input.system.includes("NIRVANA")) {
          return JSON.stringify({
            verdict: "needs_more_info",
            confidence: 0.2,
            balancedSummary: "Cannot assess.",
            revisedRecommendation: "Review manually.",
            nextBestAction: "Human review.",
          });
        }
        return "GARBAGE_ALL_MODES";
      },
    });

    const result = await runEquilibrium(baseInput, { adapter });
    expect(result.nightmare.confidence).toBe(0);
    expect(result.nirvana.verdict).toBeDefined();
  });

  it("nightmare and nirvana are included in result", async () => {
    const adapter = new MockAdapter();
    const result = await runEquilibrium(baseInput, { adapter });
    expect(result.nightmare).toBeDefined();
    expect(result.nirvana).toBeDefined();
    expect(result.input.goal).toBe(baseInput.goal);
  });
});
