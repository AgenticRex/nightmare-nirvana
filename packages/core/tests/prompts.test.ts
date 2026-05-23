import { describe, it, expect } from "vitest";
import {
  NIGHTMARE_PROMPT_BUILDERS,
  hallucinationCheckPrompt,
} from "../src/prompts/nightmarePrompts.js";
import { buildNirvanaPrompt } from "../src/prompts/nirvanaPrompts.js";
import {
  NIGHTMARE_MODES,
  NightmareOutputSchema,
  type NormalizedInput,
} from "../src/schemas.js";

const baseInput: NormalizedInput = {
  goal: "Launch an MVP in 30 days",
  originalOutput: "Build fast, ship fast, iterate.",
  riskTolerance: "medium",
  domain: "business",
};

describe("Nightmare prompt builders", () => {
  it("each mode builder includes the NIGHTMARE_MODE marker in system", () => {
    for (const mode of NIGHTMARE_MODES) {
      const builder = NIGHTMARE_PROMPT_BUILDERS[mode];
      const { system } = builder(baseInput);
      expect(system).toContain(`NIGHTMARE_MODE:${mode}`);
    }
  });

  it("each mode user string contains goal", () => {
    for (const mode of NIGHTMARE_MODES) {
      const builder = NIGHTMARE_PROMPT_BUILDERS[mode];
      const { user } = builder(baseInput);
      expect(user).toContain(baseInput.goal);
    }
  });

  it("each mode user string contains originalOutput", () => {
    for (const mode of NIGHTMARE_MODES) {
      const builder = NIGHTMARE_PROMPT_BUILDERS[mode];
      const { user } = builder(baseInput);
      expect(user).toContain(baseInput.originalOutput);
    }
  });

  it("sources are truncated to 5 max", () => {
    const inputWithSources: NormalizedInput = {
      ...baseInput,
      sources: [
        { title: "S1", excerpt: "e1" },
        { title: "S2", excerpt: "e2" },
        { title: "S3", excerpt: "e3" },
        { title: "S4", excerpt: "e4" },
        { title: "S5", excerpt: "e5" },
        { title: "S6", excerpt: "e6" },
      ],
    };
    const { user } = hallucinationCheckPrompt(inputWithSources);
    expect(user).toContain("S5");
    expect(user).not.toContain("S6");
  });
});

describe("Nirvana prompt builder", () => {
  const nightmare = NightmareOutputSchema.parse({
    summary: "Several risks detected.",
    detectedRisks: [
      { type: "execution", severity: "high", explanation: "Too fast." },
    ],
    adversarialQuestions: ["What if competitors copy this?"],
    confidence: 0.7,
  });

  it("includes NIRVANA marker in system", () => {
    const { system } = buildNirvanaPrompt(baseInput, nightmare);
    expect(system).toContain("NIRVANA");
  });

  it("includes nightmare summary in user prompt", () => {
    const { user } = buildNirvanaPrompt(baseInput, nightmare);
    expect(user).toContain(nightmare.summary);
  });

  it("includes top risks in user prompt", () => {
    const { user } = buildNirvanaPrompt(baseInput, nightmare);
    expect(user).toContain("execution");
  });
});
