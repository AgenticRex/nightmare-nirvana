import { describe, it, expect, vi } from "vitest";
import { runNightmare } from "../src/nightmare.js";
import { MockAdapter, mockNightmarePartial } from "../src/adapters/mock.js";
import { NIGHTMARE_MODES, NightmareOutputSchema, type NormalizedInput, type NightmareMode } from "../src/schemas.js";

const baseInput: NormalizedInput = {
  goal: "Launch a new SaaS product in 30 days",
  originalOutput: "Build a landing page, write docs, and launch on ProductHunt.",
  riskTolerance: "medium",
  domain: "business",
};

describe("runNightmare", () => {
  it("runs all 7 modes and returns schema-valid NightmareOutput", async () => {
    const adapter = new MockAdapter();
    const result = await runNightmare(baseInput, { adapter });
    expect(() => NightmareOutputSchema.parse(result)).not.toThrow();
    expect(result.detectedRisks.length).toBeGreaterThan(0);
  });

  it("honors modes option and skips others", async () => {
    const adapter = new MockAdapter();
    const spy = vi.fn().mockImplementation(() => mockNightmarePartial("contradiction_check"));
    const customAdapter = new MockAdapter({ responder: spy });

    await runNightmare(baseInput, {
      adapter: customAdapter,
      modes: ["contradiction_check"],
    });

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("calls onModeComplete once per mode in order", async () => {
    const adapter = new MockAdapter();
    const completed: NightmareMode[] = [];

    await runNightmare(baseInput, {
      adapter,
      modes: ["contradiction_check", "assumption_attack", "failure_simulation"],
      onModeComplete: (mode) => { completed.push(mode); },
    });

    expect(completed).toEqual([
      "contradiction_check",
      "assumption_attack",
      "failure_simulation",
    ]);
  });

  it("handles one adapter throw without crashing, produces meta.adapter_failure risk", async () => {
    let callCount = 0;
    const adapter = new MockAdapter({
      responder: (input) => {
        callCount++;
        if (callCount === 1) throw new Error("network error");
        return mockNightmarePartial("assumption_attack");
      },
    });

    const result = await runNightmare(baseInput, {
      adapter,
      modes: ["contradiction_check", "assumption_attack"],
    });

    const metaRisk = result.detectedRisks.find(
      (r) => r.type === "meta.adapter_failure"
    );
    expect(metaRisk).toBeDefined();
    expect(result.detectedRisks.length).toBeGreaterThan(0);
  });

  it("handles malformed JSON from adapter without crashing", async () => {
    const adapter = new MockAdapter({ fixed: "not json at all ###" });
    const result = await runNightmare(baseInput, {
      adapter,
      modes: ["contradiction_check"],
    });

    const metaRisk = result.detectedRisks.find(
      (r) => r.type === "meta.parse_failure"
    );
    expect(metaRisk).toBeDefined();
  });

  it("returns confidence:0 and summary about failure when all modes fail", async () => {
    const adapter = new MockAdapter({ fixed: "###GARBAGE###" });
    const result = await runNightmare(baseInput, { adapter });

    expect(result.confidence).toBe(0);
    expect(result.summary).toMatch(/failed/i);
  });

  it("confidence is the mean of partial confidences", async () => {
    let call = 0;
    const adapter = new MockAdapter({
      responder: () => {
        call++;
        return JSON.stringify({ confidence: call === 1 ? 0.6 : 0.8, summary: `call ${call}` });
      },
    });

    const result = await runNightmare(baseInput, {
      adapter,
      modes: ["contradiction_check", "assumption_attack"],
    });

    expect(result.confidence).toBeCloseTo(0.7);
  });

  it("dedupes risks that appear across multiple modes", async () => {
    const duplicateRisk = {
      type: "duplicate.risk",
      severity: "medium",
      explanation: "This exact same risk appears in every mode response.",
    };
    const adapter = new MockAdapter({
      responder: () => JSON.stringify({ detectedRisks: [duplicateRisk] }),
    });

    const result = await runNightmare(baseInput, {
      adapter,
      modes: ["contradiction_check", "assumption_attack", "failure_simulation"],
    });

    const dupes = result.detectedRisks.filter((r) => r.type === "duplicate.risk");
    expect(dupes).toHaveLength(1);
  });
});
