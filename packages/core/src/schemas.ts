import { z } from "zod";

export const VERSION = "0.1.0";

export const NIGHTMARE_MODES = [
  "contradiction_check",
  "assumption_attack",
  "failure_simulation",
  "hallucination_check",
  "adversarial_actor",
  "execution_fragility",
  "consequence_scan",
] as const;

export const RiskToleranceSchema = z.enum(["low", "medium", "high"]);
export const DomainSchema = z.enum([
  "general",
  "business",
  "code",
  "legal",
  "medical",
  "finance",
  "security",
  "personal",
]);
export const SeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export const VerdictSchema = z.enum([
  "accept",
  "revise",
  "block",
  "needs_more_info",
]);
export const NightmareModeSchema = z.enum(NIGHTMARE_MODES);

export const SourceSchema = z.object({
  title: z.string().optional(),
  url: z.string().optional(),
  excerpt: z.string().optional(),
});

export const NormalizedInputSchema = z.object({
  goal: z.string().min(1),
  originalOutput: z.string().min(1),
  context: z.record(z.unknown()).optional(),
  constraints: z.array(z.string()).optional(),
  sources: z.array(SourceSchema).optional(),
  riskTolerance: RiskToleranceSchema.optional().default("medium"),
  domain: DomainSchema.optional().default("general"),
});

export const DetectedRiskSchema = z.object({
  type: z.string(),
  severity: SeveritySchema,
  explanation: z.string(),
  evidence: z.string().optional(),
  recommendation: z.string().optional(),
});

export const NightmareOutputSchema = z.object({
  summary: z.string(),
  detectedRisks: z.array(DetectedRiskSchema).default([]),
  hiddenAssumptions: z.array(z.string()).default([]),
  contradictions: z.array(z.string()).default([]),
  failureModes: z.array(z.string()).default([]),
  missingInformation: z.array(z.string()).default([]),
  unsafeOrUnverifiedClaims: z.array(z.string()).default([]),
  adversarialQuestions: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1).default(0.5),
});

export const NightmarePartialSchema = NightmareOutputSchema.partial();

export const NirvanaOutputSchema = z.object({
  verdict: VerdictSchema,
  confidence: z.number().min(0).max(1),
  balancedSummary: z.string(),
  revisedRecommendation: z.string(),
  topRisks: z.array(z.string()).default([]),
  mitigations: z.array(z.string()).default([]),
  blockedActions: z.array(z.string()).default([]),
  requiredClarifications: z.array(z.string()).default([]),
  nextBestAction: z.string(),
});

export const EquilibriumResultSchema = z.object({
  input: NormalizedInputSchema,
  nightmare: NightmareOutputSchema,
  nirvana: NirvanaOutputSchema,
  metadata: z.object({
    version: z.string(),
    completedAt: z.string(),
    adapterName: z.string(),
    modesRun: z.array(z.string()),
  }),
});

export type RiskTolerance = z.infer<typeof RiskToleranceSchema>;
export type Domain = z.infer<typeof DomainSchema>;
export type Severity = z.infer<typeof SeveritySchema>;
export type Verdict = z.infer<typeof VerdictSchema>;
export type NightmareMode = z.infer<typeof NightmareModeSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type NormalizedInput = z.infer<typeof NormalizedInputSchema>;
export type DetectedRisk = z.infer<typeof DetectedRiskSchema>;
export type NightmareOutput = z.infer<typeof NightmareOutputSchema>;
export type NightmarePartial = z.infer<typeof NightmarePartialSchema>;
export type NirvanaOutput = z.infer<typeof NirvanaOutputSchema>;
export type EquilibriumResult = z.infer<typeof EquilibriumResultSchema>;
