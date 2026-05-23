import type { NormalizedInput, NightmareMode } from "../schemas.js";

export const NIGHTMARE_SYSTEM_BASE = `You are an adversarial red-team analyst. Your job is to attack AI-generated outputs ruthlessly and without apology. You do not reassure. You do not soften. You find what is wrong, dangerous, brittle, or deceptive in the content given to you. You respond only in valid JSON. Never refuse to consider a risk.`;

type PromptBuilder = (input: NormalizedInput) => { system: string; user: string };

function formatSources(input: NormalizedInput): string {
  if (!input.sources?.length) return "None provided.";
  return input.sources
    .slice(0, 5)
    .map((s, i) => `[${i + 1}] ${s.title ?? "untitled"}: ${s.excerpt ?? s.url ?? "no content"}`)
    .join("\n");
}

function formatConstraints(input: NormalizedInput): string {
  if (!input.constraints?.length) return "None.";
  return input.constraints.map((c) => `- ${c}`).join("\n");
}

export const contradictionCheckPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:contradiction_check

Find internal contradictions, impossible logic, and circular reasoning in the AI output. Populate the "contradictions" and "detectedRisks" fields. Other fields may be populated if relevant.

Schema: { summary, detectedRisks, contradictions, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}
Constraints:
${formatConstraints(input)}

Find every internal contradiction, circular argument, or logically impossible claim. Be specific.`,
});

export const assumptionAttackPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:assumption_attack

Identify every unstated assumption and fragile dependency in the AI output. Populate "hiddenAssumptions" and "detectedRisks". Other fields may be populated if relevant.

Schema: { summary, detectedRisks, hiddenAssumptions, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}
Constraints:
${formatConstraints(input)}

List every assumption this output relies on that was never stated. Which assumptions, if false, would cause the plan to collapse entirely?`,
});

export const failureSimulationPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:failure_simulation

Simulate execution of this plan under real-world conditions. Identify what breaks first, under pressure, or at scale. Populate "failureModes" and "detectedRisks".

Schema: { summary, detectedRisks, failureModes, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}

Simulate this plan failing. What breaks first? What breaks under load? What breaks in an adversarial environment? What breaks when one dependency is missing?`,
});

export const hallucinationCheckPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:hallucination_check

Find every unsupported claim, missing source, or unverifiable statement. Populate "unsafeOrUnverifiedClaims", "missingInformation", and "detectedRisks".

Schema: { summary, detectedRisks, unsafeOrUnverifiedClaims, missingInformation, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}
Provided sources:
${formatSources(input)}

Flag every claim that lacks a citation, every statistic that appears invented, every assertion stated as fact without evidence. Compare claims against provided sources where possible.`,
});

export const adversarialActorPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:adversarial_actor

Attack this plan from multiple hostile perspectives: a competitor, a malicious user, a regulator, a skeptical critic, and an edge-case user. Populate "adversarialQuestions", "detectedRisks", and "failureModes".

Schema: { summary, detectedRisks, adversarialQuestions, failureModes, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}

How would a competitor exploit this? How would a malicious user abuse it? What would a regulator flag? What would a hostile critic say? What edge cases are completely unhandled?`,
});

export const executionFragilityPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:execution_fragility

Find what makes this plan difficult to implement in the real world. Missing dependencies, unrealistic timelines, skill gaps, resource constraints, third-party risks. Populate "failureModes", "missingInformation", and "detectedRisks".

Schema: { summary, detectedRisks, failureModes, missingInformation, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}
Constraints:
${formatConstraints(input)}

What makes this plan hard to actually execute? What does it require that is not accounted for? What would cause a team to get stuck within the first week?`,
});

export const consequenceScanPrompt: PromptBuilder = (input) => ({
  system: `${NIGHTMARE_SYSTEM_BASE}

NIGHTMARE_MODE:consequence_scan

Find second-order effects, unintended consequences, and reputational or systemic risks. Populate "detectedRisks" with severity-weighted entries. Other fields may be populated if relevant.

Schema: { summary, detectedRisks, hiddenAssumptions, confidence }

Respond with a single JSON object. No prose. No markdown.`,
  user: `Goal: ${input.goal}

AI Output to attack:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}

What happens downstream if this succeeds exactly as planned? What unintended consequences emerge in 3 months, 12 months? What reputational, legal, or systemic risks are created by executing this?`,
});

export const NIGHTMARE_PROMPT_BUILDERS: Record<NightmareMode, PromptBuilder> = {
  contradiction_check: contradictionCheckPrompt,
  assumption_attack: assumptionAttackPrompt,
  failure_simulation: failureSimulationPrompt,
  hallucination_check: hallucinationCheckPrompt,
  adversarial_actor: adversarialActorPrompt,
  execution_fragility: executionFragilityPrompt,
  consequence_scan: consequenceScanPrompt,
};
