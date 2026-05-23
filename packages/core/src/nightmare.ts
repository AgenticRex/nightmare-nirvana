import {
  NormalizedInputSchema,
  NightmareOutputSchema,
  NightmarePartialSchema,
  NIGHTMARE_MODES,
  type NormalizedInput,
  type NightmareOutput,
  type NightmarePartial,
  type NightmareMode,
  type DetectedRisk,
} from "./schemas.js";
import type { ModelAdapter } from "./adapters/base.js";
import { NIGHTMARE_PROMPT_BUILDERS } from "./prompts/nightmarePrompts.js";
import { safeParseJson } from "./util/safeJson.js";
import { dedupeStrings, dedupeRisks } from "./util/dedupe.js";

export interface RunNightmareOptions {
  adapter: ModelAdapter;
  modes?: NightmareMode[];
  temperature?: number;
  maxTokens?: number;
  onModeComplete?: (mode: NightmareMode, partial: NightmarePartial) => void;
}

interface Aggregator {
  summaries: string[];
  detectedRisks: DetectedRisk[];
  hiddenAssumptions: string[];
  contradictions: string[];
  failureModes: string[];
  missingInformation: string[];
  unsafeOrUnverifiedClaims: string[];
  adversarialQuestions: string[];
  confidences: number[];
}

function emptyAggregator(): Aggregator {
  return {
    summaries: [],
    detectedRisks: [],
    hiddenAssumptions: [],
    contradictions: [],
    failureModes: [],
    missingInformation: [],
    unsafeOrUnverifiedClaims: [],
    adversarialQuestions: [],
    confidences: [],
  };
}

function mergePartial(agg: Aggregator, partial: NightmarePartial): void {
  if (partial.summary) agg.summaries.push(partial.summary);
  if (partial.detectedRisks) agg.detectedRisks.push(...partial.detectedRisks);
  if (partial.hiddenAssumptions) agg.hiddenAssumptions.push(...partial.hiddenAssumptions);
  if (partial.contradictions) agg.contradictions.push(...partial.contradictions);
  if (partial.failureModes) agg.failureModes.push(...partial.failureModes);
  if (partial.missingInformation) agg.missingInformation.push(...partial.missingInformation);
  if (partial.unsafeOrUnverifiedClaims) agg.unsafeOrUnverifiedClaims.push(...partial.unsafeOrUnverifiedClaims);
  if (partial.adversarialQuestions) agg.adversarialQuestions.push(...partial.adversarialQuestions);
  if (typeof partial.confidence === "number") agg.confidences.push(partial.confidence);
}

function buildOutput(agg: Aggregator): NightmareOutput {
  const summary = agg.summaries.join(" | ").slice(0, 1500) || "Nightmare analysis complete.";
  const confidence =
    agg.confidences.length > 0
      ? agg.confidences.reduce((a, b) => a + b, 0) / agg.confidences.length
      : 0.5;

  return NightmareOutputSchema.parse({
    summary,
    detectedRisks: dedupeRisks(agg.detectedRisks),
    hiddenAssumptions: dedupeStrings(agg.hiddenAssumptions),
    contradictions: dedupeStrings(agg.contradictions),
    failureModes: dedupeStrings(agg.failureModes),
    missingInformation: dedupeStrings(agg.missingInformation),
    unsafeOrUnverifiedClaims: dedupeStrings(agg.unsafeOrUnverifiedClaims),
    adversarialQuestions: dedupeStrings(agg.adversarialQuestions),
    confidence,
  });
}

export async function runNightmare(
  input: NormalizedInput,
  options: RunNightmareOptions
): Promise<NightmareOutput> {
  const validated = NormalizedInputSchema.parse(input);
  const modes = options.modes ?? ([...NIGHTMARE_MODES] as NightmareMode[]);
  const agg = emptyAggregator();
  let allFailed = true;

  for (const mode of modes) {
    const builder = NIGHTMARE_PROMPT_BUILDERS[mode];
    const prompt = builder(validated);

    let raw: string;
    try {
      raw = await options.adapter.complete({
        system: prompt.system,
        user: prompt.user,
        temperature: options.temperature ?? 0.4,
        maxTokens: options.maxTokens ?? 2048,
      });
    } catch (err) {
      const partial: NightmarePartial = {
        detectedRisks: [
          {
            type: "meta.adapter_failure",
            severity: "low",
            explanation: `Adapter threw during mode "${mode}": ${err instanceof Error ? err.message : String(err)}`,
          },
        ],
      };
      mergePartial(agg, partial);
      options.onModeComplete?.(mode, partial);
      continue;
    }

    const parsed = safeParseJson<NightmarePartial>(raw);
    if (!parsed.ok || parsed.data === null) {
      const partial: NightmarePartial = {
        detectedRisks: [
          {
            type: "meta.parse_failure",
            severity: "low",
            explanation: `Failed to parse model output during mode "${mode}": ${parsed.error ?? "unknown error"}`,
          },
        ],
      };
      mergePartial(agg, partial);
      options.onModeComplete?.(mode, partial);
      continue;
    }

    const validated2 = NightmarePartialSchema.safeParse(parsed.data);
    if (!validated2.success) {
      const partial: NightmarePartial = {
        detectedRisks: [
          {
            type: "meta.parse_failure",
            severity: "low",
            explanation: `Schema validation failed during mode "${mode}": ${validated2.error.message}`,
          },
        ],
      };
      mergePartial(agg, partial);
      options.onModeComplete?.(mode, partial);
      continue;
    }

    allFailed = false;
    mergePartial(agg, validated2.data);
    options.onModeComplete?.(mode, validated2.data);
  }

  if (allFailed) {
    return NightmareOutputSchema.parse({
      summary: "Nightmare analysis failed for all modes. Manual review required.",
      detectedRisks: agg.detectedRisks,
      confidence: 0,
    });
  }

  return buildOutput(agg);
}
