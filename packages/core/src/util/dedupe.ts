import type { DetectedRisk, Severity } from "../schemas.js";

const SEVERITY_RANK: Record<Severity, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

export function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const key = item.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(item);
    }
  }
  return result;
}

export function dedupeRisks(risks: DetectedRisk[]): DetectedRisk[] {
  const map = new Map<string, DetectedRisk>();
  for (const risk of risks) {
    const key = `${risk.type}::${risk.explanation.toLowerCase().slice(0, 80)}`;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { ...risk });
    } else {
      const merged: DetectedRisk = {
        ...existing,
        severity:
          SEVERITY_RANK[risk.severity] > SEVERITY_RANK[existing.severity]
            ? risk.severity
            : existing.severity,
        evidence: existing.evidence ?? risk.evidence,
        recommendation: existing.recommendation ?? risk.recommendation,
      };
      map.set(key, merged);
    }
  }
  return Array.from(map.values());
}
