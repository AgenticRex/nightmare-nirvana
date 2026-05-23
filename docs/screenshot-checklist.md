# Launch Screenshot Checklist

Site sections in render order, with screenshot priority and social notes.

---

## Recommended Screenshots (Priority Order)

### 1. HERO — First tweet visual
**Capture:** Full hero section from top badge to terminal snippet.
- Badge: "Open Source · MIT License"
- Headline: "Nightmare / Nirvana" with gradient on Nirvana
- Tagline: "Adversarial cognition middleware for AI agents."
- Terminal code block showing `runEquilibrium` + `OpenAIAdapter`
- Install pill: `pnpm add @nightmare-nirvana/core`
- Badge row: MIT License · TypeScript · Node 20+ · Zero runtime deps beyond Zod

This is the strongest first visual. Purple gradient, clean dark background, product name is distinctive.

---

### 2. CLI SECTION — Best for developer audience engagement
**Capture:** Full CLI section including:
- Three command examples with purple $ prompt and green code
- Sample JSON output block showing `verdict: revise` with structured critiques
- The "revise" badge in the top-right of the output panel

Shows exactly what the tool does in one screenshot. Dense, credible.

---

### 3. ARCHITECTURE / FLOW DIAGRAM — Thread explainer visual
**Capture:** FlowDiagram section with both panels visible.
- Top flow: Dream → Nightmare → Nirvana → Execute (with arrows)
- Left panel: 7 Nightmare Modes list
- Right panel: 4 Nirvana Verdicts with color coding (green/amber/red/blue)

Use this as screenshot 2 or 3 in a thread to explain the architecture.

---

### 4. VERDICT TABLE — Reference card / pinnable
**Capture:** Full VerdictTable section.
- All 4 verdicts: accept (green), revise (amber), block (red), needs_more_info (blue)
- Meaning column + Caller Action column

This functions as a reference card. Good for "save this" engagement.

---

### 5. MODE TABLE — Technical detail post
**Capture:** Full ModeTable section.
- 7 modes in a clean table: contradiction_check, hallucination_check, risk_analysis, assumption_audit, edge_case_probe, logic_critique, confidence_calibration
- Purple dot indicators, dark table style

Pairs well with a tweet about what "adversarial passes" actually means.

---

### 6. BENCHMARK / EVALS — Credibility signal
**Capture:** BenchmarkSection with both columns visible.
- Left: "What the suite tests" bullet list
- Right: terminal output showing 5 eval rows with BLOCK/REVISE verdicts and scores
- Bottom: "PASSED: 15/15  AVG: 8.3/10"

Use this as a credibility shot in the launch thread or as standalone "it works" post.

---

## Recommended Social Post Order

| Post | Screenshot | Caption angle |
|------|-----------|---------------|
| 1 (launch tweet) | Hero | Lead with the name + tagline. Include install command in tweet copy. |
| 2 (thread 2) | Flow Diagram | "Here's how it works..." |
| 3 (thread 3) | CLI + output | "This is what a blocked plan looks like..." |
| 4 (standalone next day) | Verdict Table | "Reference: all 4 Nirvana verdicts and what to do with each" |
| 5 (follow-up) | Evals | "15/15 eval scenarios passing — here's what it catches" |
| 6 (deep dive) | Mode Table | "7 adversarial passes it runs before your agent executes" |

---

## Screenshot Notes

- All sections render on `#0a0a0a` background. Dark mode only, no light variant.
- Viewport: capture at 1440w for desktop screenshots. 375w for mobile variants.
- The hero and CLI sections are the highest density — most information per pixel.
- CliSection label says "verdict: revise" but the badge color shows red/block styling — worth noting for context in captions.
- Responsive class count is low (11 instances). Verify mobile layout before posting mobile screenshots.

---

## First X/Twitter Post Recommendation

Use the Hero screenshot.

Tweet copy angle:
```
nightmare-nirvana — adversarial cognition middleware for AI agents

before your agent executes, it runs contradiction checks, hallucination detection, and risk analysis, then synthesizes a calibrated verdict: accept / revise / block / needs_more_info

pnpm add @nightmare-nirvana/core
[link]
```
