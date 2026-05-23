const modes = [
  {
    name: "contradiction_check",
    description: "Detects internal logical contradictions between claims within the output.",
  },
  {
    name: "hallucination_check",
    description: "Flags unverified factual assertions that lack grounding or evidence.",
  },
  {
    name: "risk_analysis",
    description: "Identifies execution risks, failure modes, and unintended consequences.",
  },
  {
    name: "assumption_audit",
    description: "Surfaces implicit assumptions that are unstated but load-bearing.",
  },
  {
    name: "edge_case_probe",
    description: "Stress-tests the output against boundary conditions and degenerate inputs.",
  },
  {
    name: "logic_critique",
    description: "Evaluates whether conclusions follow from the stated premises.",
  },
  {
    name: "confidence_calibration",
    description: "Assesses whether expressed certainty matches actual evidential support.",
  },
];

export default function ModeTable() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Modes
        </h2>
        <p className="mb-10 text-3xl font-bold text-white">Nightmare Modes</p>

        <div className="rounded-lg border border-[#1e1e1e] overflow-hidden">
          <div className="grid grid-cols-[1fr_2fr] border-b border-[#1a1a1a] bg-[#0d0d0d] px-4 py-3 text-xs font-mono uppercase tracking-wider text-[#444]">
            <span>Mode</span>
            <span>Description</span>
          </div>
          {modes.map((mode, i) => (
            <div
              key={mode.name}
              className={`grid grid-cols-[1fr_2fr] gap-4 px-4 py-4 ${
                i < modes.length - 1 ? "border-b border-[#141414]" : ""
              } bg-[#0a0a0a] transition-colors hover:bg-[#0f0f0f]`}
            >
              <div className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#7c3aed]" />
                <code className="text-xs text-[#a78bfa] break-all">
                  {mode.name}
                </code>
              </div>
              <p className="text-sm text-[#666] leading-relaxed">
                {mode.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
