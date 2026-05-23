import type { ModelAdapter, AdapterCompleteInput } from "./base.js";
import type { NightmarePartial, NirvanaOutput } from "../schemas.js";

export function mockNightmarePartial(mode: string): string {
  const partial: NightmarePartial = {
    summary: `Adversarial analysis for mode: ${mode}`,
    detectedRisks: [
      {
        type: mode,
        severity: "medium",
        explanation: `Simulated risk detected during ${mode} analysis.`,
        recommendation: "Review and validate before proceeding.",
      },
    ],
    hiddenAssumptions: [`Assumption seeded by ${mode}`],
    contradictions:
      mode === "contradiction_check" ? [`Contradiction detected in ${mode}`] : [],
    failureModes:
      mode === "failure_simulation" ? [`Failure mode from ${mode}`] : [],
    missingInformation: [`Missing info flagged by ${mode}`],
    unsafeOrUnverifiedClaims:
      mode === "hallucination_check" ? [`Unverified claim from ${mode}`] : [],
    adversarialQuestions: [`What if this assumption about ${mode} is wrong?`],
    confidence: 0.7,
  };
  return JSON.stringify(partial);
}

export function mockNirvana(): string {
  const output: NirvanaOutput = {
    verdict: "revise",
    confidence: 0.7,
    balancedSummary:
      "The original output has merit but requires revision to address identified risks.",
    revisedRecommendation:
      "Proceed with caution after addressing the top risks and filling information gaps.",
    topRisks: ["Risk A identified by Nightmare", "Risk B identified by Nightmare"],
    mitigations: ["Validate assumptions before execution", "Gather missing information"],
    blockedActions: [],
    requiredClarifications: ["Clarify the scope of the proposed action"],
    nextBestAction: "Address top risks then re-evaluate.",
  };
  return JSON.stringify(output);
}

export type MockResponder = (
  input: AdapterCompleteInput
) => string | Promise<string>;

export interface MockAdapterOptions {
  responder?: MockResponder;
  fixed?: string;
}

export class MockAdapter implements ModelAdapter {
  readonly name = "mock";
  private readonly responder: MockResponder | undefined;
  private readonly fixed: string | undefined;

  constructor(options: MockAdapterOptions = {}) {
    this.responder = options.responder;
    this.fixed = options.fixed;
  }

  async complete(input: AdapterCompleteInput): Promise<string> {
    if (this.responder) return this.responder(input);
    if (this.fixed !== undefined) return this.fixed;
    return this._defaultRespond(input);
  }

  private _defaultRespond(input: AdapterCompleteInput): string {
    if (input.system.includes("NIRVANA")) {
      return mockNirvana();
    }
    const modeMatch = /NIGHTMARE_MODE:(\S+)/.exec(input.system);
    const mode = modeMatch?.[1] ?? "unknown";
    return mockNightmarePartial(mode);
  }
}
