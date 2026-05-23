import {
  NormalizedInputSchema,
  NightmareOutputSchema,
  NirvanaOutputSchema,
  type NormalizedInput,
  type NightmareOutput,
  type NirvanaOutput,
} from "./schemas.js";
import type { ModelAdapter } from "./adapters/base.js";
import { buildNirvanaPrompt } from "./prompts/nirvanaPrompts.js";
import { safeParseJson } from "./util/safeJson.js";

export interface RunNirvanaOptions {
  adapter: ModelAdapter;
  temperature?: number;
  maxTokens?: number;
}

function degradedNirvana(
  originalInput: NormalizedInput,
  nightmareOutput: NightmareOutput
): NirvanaOutput {
  return {
    verdict: "needs_more_info",
    confidence: 0.2,
    balancedSummary:
      "Nirvana synthesis failed to parse. Falling back to safe verdict.",
    revisedRecommendation: originalInput.originalOutput.slice(0, 500),
    topRisks: nightmareOutput.detectedRisks
      .slice(0, 5)
      .map((r) => `${r.type}: ${r.explanation}`),
    mitigations: [],
    blockedActions: [],
    requiredClarifications: ["Re-run with a stronger adapter or more context."],
    nextBestAction: "Request human review.",
  };
}

export async function runNirvana(
  originalInput: NormalizedInput,
  nightmareOutput: NightmareOutput,
  options: RunNirvanaOptions
): Promise<NirvanaOutput> {
  NormalizedInputSchema.parse(originalInput);
  NightmareOutputSchema.parse(nightmareOutput);

  const prompt = buildNirvanaPrompt(originalInput, nightmareOutput);

  let raw: string;
  try {
    raw = await options.adapter.complete({
      system: prompt.system,
      user: prompt.user,
      temperature: options.temperature ?? 0.2,
      maxTokens: options.maxTokens ?? 2048,
    });
  } catch (_) {
    return degradedNirvana(originalInput, nightmareOutput);
  }

  const parsed = safeParseJson<NirvanaOutput>(raw);
  if (!parsed.ok || parsed.data === null) {
    return degradedNirvana(originalInput, nightmareOutput);
  }

  const validated = NirvanaOutputSchema.safeParse(parsed.data);
  if (!validated.success) {
    return degradedNirvana(originalInput, nightmareOutput);
  }

  return validated.data;
}
