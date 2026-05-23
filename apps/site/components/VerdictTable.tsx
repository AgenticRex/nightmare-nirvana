const verdicts = [
  {
    verdict: "accept",
    color: "#16a34a",
    bg: "#0a1f0a",
    border: "#1a3a1a",
    meaning: "Output passed all adversarial checks with sufficient confidence.",
    action: "Proceed with execution as planned.",
  },
  {
    verdict: "revise",
    color: "#d97706",
    bg: "#1f180a",
    border: "#3a2a0a",
    meaning:
      "Output contains fixable issues — hallucinations, gaps, or low-severity contradictions.",
    action: "Route back to the agent with critique context for a revised pass.",
  },
  {
    verdict: "block",
    color: "#dc2626",
    bg: "#1f0a0a",
    border: "#3a1010",
    meaning:
      "Output contains high-severity risk, logical failure, or dangerous assumptions.",
    action: "Do not execute. Escalate to human review or abort the task.",
  },
  {
    verdict: "needs_more_info",
    color: "#2563eb",
    bg: "#0a0f1f",
    border: "#0a1a3a",
    meaning:
      "Critiques are inconclusive due to missing context, ambiguous scope, or underspecified inputs.",
    action: "Request clarification from the user or upstream system before proceeding.",
  },
];

export default function VerdictTable() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Verdicts
        </h2>
        <p className="mb-10 text-3xl font-bold text-white">Nirvana Verdicts</p>

        {/* Header row */}
        <div className="rounded-t-lg border border-[#1e1e1e] overflow-hidden">
          <div className="grid grid-cols-[140px_1fr_1fr] border-b border-[#1a1a1a] bg-[#0d0d0d] px-4 py-3 text-xs font-mono uppercase tracking-wider text-[#444]">
            <span>Verdict</span>
            <span>Meaning</span>
            <span>Caller Action</span>
          </div>

          {verdicts.map((v, i) => (
            <div
              key={v.verdict}
              className={`grid grid-cols-[140px_1fr_1fr] gap-4 px-4 py-5 bg-[#0a0a0a] ${
                i < verdicts.length - 1 ? "border-b border-[#141414]" : ""
              }`}
            >
              <div>
                <span
                  className="inline-block rounded px-2.5 py-1 text-xs font-mono font-semibold"
                  style={{
                    color: v.color,
                    background: v.bg,
                    border: `1px solid ${v.border}`,
                  }}
                >
                  {v.verdict}
                </span>
              </div>
              <p className="text-sm text-[#666] leading-relaxed">{v.meaning}</p>
              <p className="text-sm text-[#888] leading-relaxed">{v.action}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
