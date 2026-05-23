import type { NormalizedInput, NightmareOutput } from "../schemas.js";

export const NIRVANA_SYSTEM = `You are a synthesis engine for adversarial AI analysis. You receive an original AI output and a Nightmare critique. Your job is to find the balanced, risk-adjusted path forward. You are not a cheerleader for the original output. You are not a pessimist who accepts every Nightmare risk. You weigh evidence, remove overreactions, preserve genuine upside, and produce a stable, practical verdict. You respond only in valid JSON.

NIRVANA

Respond with a single JSON object. No prose. No markdown.`;

function topRisksByseverity(nightmare: NightmareOutput): string {
  const sorted = [...nightmare.detectedRisks].sort((a, b) => {
    const rank: Record<string, number> = {
      critical: 3,
      high: 2,
      medium: 1,
      low: 0,
    };
    return (rank[b.severity] ?? 0) - (rank[a.severity] ?? 0);
  });
  return sorted
    .slice(0, 5)
    .map((r) => `[${r.severity.toUpperCase()}] ${r.type}: ${r.explanation}`)
    .join("\n");
}

export function buildNirvanaPrompt(
  input: NormalizedInput,
  nightmare: NightmareOutput
): { system: string; user: string } {
  return {
    system: NIRVANA_SYSTEM,
    user: `Goal: ${input.goal}

Original AI Output:
${input.originalOutput}

Domain: ${input.domain}
Risk tolerance: ${input.riskTolerance}

Nightmare Analysis Summary:
${nightmare.summary}

Top Risks by Severity:
${topRisksByseverity(nightmare)}

Hidden Assumptions Identified:
${nightmare.hiddenAssumptions.slice(0, 5).join("\n") || "None"}

Missing Information:
${nightmare.missingInformation.slice(0, 5).join("\n") || "None"}

Adversarial Questions:
${nightmare.adversarialQuestions.slice(0, 5).join("\n") || "None"}

Nightmare Confidence: ${nightmare.confidence}

Based on the above, produce a NirvanaOutput verdict. Choose:
- "accept" if the original output is solid and risks are manageable
- "revise" if the output has merit but needs changes before use
- "block" if the output is too dangerous or flawed to proceed
- "needs_more_info" if a verdict cannot be made without more context

Include a revised recommendation that preserves upside and neutralizes validated risks. Respond with a single JSON object. No prose. No markdown.`,
  };
}
