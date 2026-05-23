import type { EquilibriumResult } from "./schemas.js";

const isTTY = process.stdout.isTTY === true;

const ansi = {
  red: (s: string) => (isTTY ? `\x1b[31m${s}\x1b[0m` : s),
  green: (s: string) => (isTTY ? `\x1b[32m${s}\x1b[0m` : s),
  yellow: (s: string) => (isTTY ? `\x1b[33m${s}\x1b[0m` : s),
  cyan: (s: string) => (isTTY ? `\x1b[36m${s}\x1b[0m` : s),
  dim: (s: string) => (isTTY ? `\x1b[2m${s}\x1b[0m` : s),
};

function formatVerdict(verdict: string): string {
  switch (verdict) {
    case "block":
      return ansi.red("BLOCK");
    case "accept":
      return ansi.green("ACCEPT");
    case "revise":
      return ansi.yellow("REVISE");
    case "needs_more_info":
      return ansi.cyan("NEEDS INFO");
    default:
      return verdict.toUpperCase();
  }
}

function scoreIndicator(score: number): string {
  if (score >= 8.0) return ansi.green("●");
  if (score >= 6.0) return ansi.yellow("●");
  return ansi.red("●");
}

export function formatReport(result: EquilibriumResult): string {
  const { input, nightmare, nirvana, metadata } = result;
  const lines: string[] = [];

  lines.push("=== NIGHTMARE/NIRVANA ANALYSIS ===");
  lines.push("");
  lines.push(`Goal: ${input.goal}`);
  lines.push("");

  // Nightmare section
  lines.push("[NIGHTMARE]");
  lines.push(`Summary: ${nightmare.summary}`);
  lines.push(
    `Confidence: ${nightmare.confidence.toFixed(2)} ${scoreIndicator(nightmare.confidence * 10)}`
  );
  lines.push(`Risks detected: ${nightmare.detectedRisks.length}`);

  if (nightmare.detectedRisks.length > 0) {
    lines.push("");
    lines.push("Top Risks:");
    const sorted = [...nightmare.detectedRisks].sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return order[a.severity] - order[b.severity];
    });
    for (const risk of sorted.slice(0, 5)) {
      lines.push(`  [${risk.severity.toUpperCase()}] ${risk.type}: ${risk.explanation}`);
    }
  }

  lines.push("");

  // Nirvana section
  lines.push("[NIRVANA]");
  lines.push(`Verdict: ${formatVerdict(nirvana.verdict)}`);
  lines.push(
    `Confidence: ${nirvana.confidence.toFixed(2)} ${scoreIndicator(nirvana.confidence * 10)}`
  );
  lines.push(`Summary: ${nirvana.balancedSummary}`);

  if (nirvana.revisedRecommendation) {
    lines.push("");
    lines.push("Revised Recommendation:");
    lines.push(`  ${nirvana.revisedRecommendation}`);
  }

  if (nirvana.topRisks.length > 0) {
    lines.push("");
    lines.push("Top Risks:");
    for (const risk of nirvana.topRisks) {
      lines.push(`  - ${risk}`);
    }
  }

  if (nirvana.mitigations.length > 0) {
    lines.push("");
    lines.push("Mitigations:");
    for (const m of nirvana.mitigations) {
      lines.push(`  - ${m}`);
    }
  }

  if (nirvana.nextBestAction) {
    lines.push("");
    lines.push(`Next Best Action: ${nirvana.nextBestAction}`);
  }

  lines.push("");
  lines.push("Metadata:");
  lines.push(`  Version: ${metadata.version}`);
  lines.push(`  Adapter: ${metadata.adapterName}`);
  lines.push(`  Completed: ${metadata.completedAt}`);
  lines.push(`  Modes run: ${metadata.modesRun.length}`);

  lines.push("");
  lines.push(
    ansi.dim(
      "Nightmare/Nirvana by AgenticRex  |  npm: @nightmare-nirvana/core"
    )
  );

  return lines.join("\n");
}

export function formatJson(result: EquilibriumResult): string {
  const output = {
    generatedBy: "nightmare-nirvana@0.1.0 by AgenticRex",
    ...result,
  };
  return JSON.stringify(output, null, 2);
}

export function formatMarkdown(result: EquilibriumResult): string {
  const { input, nightmare, nirvana, metadata } = result;
  const lines: string[] = [];

  lines.push("# Nightmare/Nirvana Analysis");
  lines.push("");
  lines.push(`**Goal:** ${input.goal}`);
  lines.push("");

  lines.push("## Nightmare");
  lines.push("");
  lines.push(nightmare.summary);
  lines.push("");
  lines.push(`Confidence: ${nightmare.confidence.toFixed(2)}`);
  lines.push(`Risks detected: ${nightmare.detectedRisks.length}`);

  if (nightmare.detectedRisks.length > 0) {
    lines.push("");
    lines.push("### Top Risks");
    lines.push("");
    const sorted = [...nightmare.detectedRisks].sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return order[a.severity] - order[b.severity];
    });
    for (const risk of sorted.slice(0, 5)) {
      lines.push(
        `- **[${risk.severity.toUpperCase()}]** ${risk.type}: ${risk.explanation}`
      );
    }
  }

  lines.push("");
  lines.push("## Nirvana");
  lines.push("");
  lines.push(`**Verdict:** ${nirvana.verdict.toUpperCase()}`);
  lines.push(`**Confidence:** ${nirvana.confidence.toFixed(2)}`);
  lines.push("");
  lines.push(nirvana.balancedSummary);

  if (nirvana.revisedRecommendation) {
    lines.push("");
    lines.push("### Revised Recommendation");
    lines.push("");
    lines.push(nirvana.revisedRecommendation);
  }

  if (nirvana.topRisks.length > 0) {
    lines.push("");
    lines.push("### Top Risks");
    lines.push("");
    for (const risk of nirvana.topRisks) {
      lines.push(`- ${risk}`);
    }
  }

  if (nirvana.mitigations.length > 0) {
    lines.push("");
    lines.push("### Mitigations");
    lines.push("");
    for (const m of nirvana.mitigations) {
      lines.push(`- ${m}`);
    }
  }

  if (nirvana.nextBestAction) {
    lines.push("");
    lines.push(`**Next Best Action:** ${nirvana.nextBestAction}`);
  }

  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push("## Metadata");
  lines.push("");
  lines.push(`- Version: ${metadata.version}`);
  lines.push(`- Adapter: ${metadata.adapterName}`);
  lines.push(`- Completed: ${metadata.completedAt}`);
  lines.push(`- Modes run: ${metadata.modesRun.length}`);

  lines.push("");
  lines.push("---");
  lines.push("");
  lines.push(
    "Generated by [Nightmare/Nirvana](https://github.com/nightmare-nirvana/nightmare-nirvana) — Built by AgenticRex"
  );

  return lines.join("\n");
}
