import { describe, it, expect } from "vitest";
import { dedupeStrings, dedupeRisks } from "../src/util/dedupe.js";
import type { DetectedRisk } from "../src/schemas.js";

describe("dedupeStrings", () => {
  it("removes exact duplicates", () => {
    const result = dedupeStrings(["a", "b", "a"]);
    expect(result).toEqual(["a", "b"]);
  });

  it("collapses case differences", () => {
    const result = dedupeStrings(["Hello", "hello", "HELLO"]);
    expect(result).toEqual(["Hello"]);
  });

  it("trims whitespace before comparing", () => {
    const result = dedupeStrings(["  test  ", "test", " test"]);
    expect(result).toEqual(["  test  "]);
  });

  it("preserves first occurrence", () => {
    const result = dedupeStrings(["first", "FIRST", "second"]);
    expect(result[0]).toBe("first");
  });
});

describe("dedupeRisks", () => {
  it("keeps higher severity on duplicate key", () => {
    const risks: DetectedRisk[] = [
      { type: "t1", severity: "low", explanation: "same explanation here" },
      { type: "t1", severity: "high", explanation: "same explanation here" },
    ];
    const result = dedupeRisks(risks);
    expect(result).toHaveLength(1);
    expect(result[0]?.severity).toBe("high");
  });

  it("merges empty recommendation from lower-priority entry", () => {
    const risks: DetectedRisk[] = [
      { type: "t1", severity: "low", explanation: "same explanation here", recommendation: "fix it" },
      { type: "t1", severity: "high", explanation: "same explanation here" },
    ];
    const result = dedupeRisks(risks);
    expect(result[0]?.recommendation).toBe("fix it");
  });

  it("merges empty evidence from second entry", () => {
    const risks: DetectedRisk[] = [
      { type: "t1", severity: "low", explanation: "same explanation here" },
      { type: "t1", severity: "high", explanation: "same explanation here", evidence: "proof" },
    ];
    const result = dedupeRisks(risks);
    expect(result[0]?.evidence).toBe("proof");
  });

  it("keeps distinct risks separate", () => {
    const risks: DetectedRisk[] = [
      { type: "t1", severity: "low", explanation: "risk one" },
      { type: "t2", severity: "medium", explanation: "risk two" },
    ];
    const result = dedupeRisks(risks);
    expect(result).toHaveLength(2);
  });
});
