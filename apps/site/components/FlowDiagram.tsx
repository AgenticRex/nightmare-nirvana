export default function FlowDiagram() {
  const modes = [
    "contradiction_check",
    "hallucination_check",
    "risk_analysis",
    "assumption_audit",
    "edge_case_probe",
    "logic_critique",
    "confidence_calibration",
  ];

  const verdicts = ["accept", "revise", "block", "needs_more_info"];
  const verdictColors: Record<string, string> = {
    accept: "#16a34a",
    revise: "#d97706",
    block: "#dc2626",
    needs_more_info: "#2563eb",
  };

  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Architecture
        </h2>
        <p className="mb-14 text-3xl font-bold text-white">How It Works</p>

        {/* Top flow: Dream → Nightmare → Nirvana → Execute */}
        <div className="mb-14 flex flex-wrap items-center justify-center gap-0">
          {[
            { label: "Dream", sub: "Agent output", color: "#666" },
            null,
            { label: "Nightmare", sub: "Adversarial passes", color: "#7c3aed" },
            null,
            { label: "Nirvana", sub: "Synthesis + verdict", color: "#2563eb" },
            null,
            { label: "Execute", sub: "Or reject/revise", color: "#16a34a" },
          ].map((node, i) => {
            if (!node) {
              return (
                <div key={i} className="flex items-center">
                  <svg
                    width="32"
                    height="16"
                    viewBox="0 0 32 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 8h26M22 4l6 4-6 4"
                      stroke="#333"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              );
            }
            return (
              <div
                key={i}
                className="flex flex-col items-center rounded-lg border border-[#1e1e1e] bg-[#0f0f0f] px-6 py-4 text-center"
                style={{ borderColor: `${node.color}33` }}
              >
                <span
                  className="text-base font-bold font-mono"
                  style={{ color: node.color }}
                >
                  {node.label}
                </span>
                <span className="mt-1 text-xs text-[#555]">{node.sub}</span>
              </div>
            );
          })}
        </div>

        {/* Two columns: Nightmare modes + Nirvana verdicts */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Nightmare modes */}
          <div className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] p-6">
            <div className="mb-4 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: "#7c3aed" }}
              />
              <span className="text-sm font-mono text-[#7c3aed] uppercase tracking-wider">
                Nightmare Modes
              </span>
            </div>
            <div className="space-y-2">
              {modes.map((mode) => (
                <div
                  key={mode}
                  className="flex items-center gap-3 rounded border border-[#1a1a1a] bg-[#111] px-3 py-2"
                >
                  <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#7c3aed] opacity-60" />
                  <code className="text-xs text-[#aaa]">{mode}</code>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 2v10M5 9l3 4 3-4"
                  stroke="#333"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <code className="text-xs text-[#444]">NightmareOutput[]</code>
            </div>
          </div>

          {/* Nirvana verdicts */}
          <div className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] p-6">
            <div className="mb-4 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: "#2563eb" }}
              />
              <span className="text-sm font-mono text-[#2563eb] uppercase tracking-wider">
                Nirvana Verdicts
              </span>
            </div>
            <div className="space-y-2">
              {verdicts.map((verdict) => (
                <div
                  key={verdict}
                  className="flex items-center gap-3 rounded border border-[#1a1a1a] bg-[#111] px-3 py-2"
                >
                  <span
                    className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                    style={{ background: verdictColors[verdict] }}
                  />
                  <code className="text-xs" style={{ color: verdictColors[verdict] }}>
                    {verdict}
                  </code>
                </div>
              ))}
            </div>
            <div className="mt-4 text-xs text-[#444] font-mono">
              → caller decides execution path
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
