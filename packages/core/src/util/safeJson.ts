export interface SafeParseResult<T> {
  ok: boolean;
  data: T | null;
  raw: string;
  error?: string;
}

export function stripCodeFences(s: string): string {
  return s
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();
}

export function extractFirstJsonObject(s: string): string | null {
  const start = s.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}

export function safeParseJson<T = unknown>(s: string): SafeParseResult<T> {
  const raw = s;

  try {
    const data = JSON.parse(s) as T;
    return { ok: true, data, raw };
  } catch (_) {
    // try stripping fences
  }

  const stripped = stripCodeFences(s);
  try {
    const data = JSON.parse(stripped) as T;
    return { ok: true, data, raw };
  } catch (_) {
    // try extracting object
  }

  const extracted = extractFirstJsonObject(stripped) ?? extractFirstJsonObject(s);
  if (extracted) {
    try {
      const data = JSON.parse(extracted) as T;
      return { ok: true, data, raw };
    } catch (err) {
      return {
        ok: false,
        data: null,
        raw,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  return {
    ok: false,
    data: null,
    raw,
    error: "No valid JSON object found in input",
  };
}
