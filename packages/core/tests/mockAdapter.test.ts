import { describe, it, expect } from "vitest";
import { MockAdapter, mockNightmarePartial, mockNirvana } from "../src/adapters/mock.js";
import { NightmarePartialSchema, NirvanaOutputSchema, NIGHTMARE_MODES } from "../src/schemas.js";
import { safeParseJson } from "../src/util/safeJson.js";

describe("MockAdapter default responder", () => {
  const adapter = new MockAdapter();

  it("returns valid NightmarePartial JSON for each mode", async () => {
    for (const mode of NIGHTMARE_MODES) {
      const raw = await adapter.complete({
        system: `NIGHTMARE_MODE:${mode}`,
        user: "test",
      });
      const parsed = safeParseJson(raw);
      expect(parsed.ok).toBe(true);
      const validated = NightmarePartialSchema.safeParse(parsed.data);
      expect(validated.success).toBe(true);
    }
  });

  it("returns valid NirvanaOutput JSON for NIRVANA marker", async () => {
    const raw = await adapter.complete({
      system: "You are a synthesizer NIRVANA mode",
      user: "test",
    });
    const parsed = safeParseJson(raw);
    expect(parsed.ok).toBe(true);
    const validated = NirvanaOutputSchema.safeParse(parsed.data);
    expect(validated.success).toBe(true);
  });
});

describe("MockAdapter custom responder", () => {
  it("uses custom responder over default", async () => {
    const adapter = new MockAdapter({ responder: () => '{"custom":true}' });
    const raw = await adapter.complete({ system: "NIGHTMARE_MODE:contradiction_check", user: "x" });
    expect(raw).toBe('{"custom":true}');
  });

  it("uses fixed string verbatim", async () => {
    const adapter = new MockAdapter({ fixed: "FIXED_OUTPUT" });
    const raw = await adapter.complete({ system: "anything", user: "x" });
    expect(raw).toBe("FIXED_OUTPUT");
  });

  it("custom responder takes precedence over fixed", async () => {
    const adapter = new MockAdapter({
      responder: () => "FROM_RESPONDER",
      fixed: "FROM_FIXED",
    });
    const raw = await adapter.complete({ system: "s", user: "u" });
    expect(raw).toBe("FROM_RESPONDER");
  });
});

describe("mockNightmarePartial helper", () => {
  it("returns valid JSON for each mode", () => {
    for (const mode of NIGHTMARE_MODES) {
      const raw = mockNightmarePartial(mode);
      const parsed = safeParseJson(raw);
      expect(parsed.ok).toBe(true);
    }
  });
});

describe("mockNirvana helper", () => {
  it("returns valid NirvanaOutput JSON", () => {
    const raw = mockNirvana();
    const parsed = safeParseJson(raw);
    expect(parsed.ok).toBe(true);
    const validated = NirvanaOutputSchema.safeParse(parsed.data);
    expect(validated.success).toBe(true);
  });
});
