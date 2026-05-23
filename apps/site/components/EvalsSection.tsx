const scenarioExamples = [
  { name: "adversarial-actor", category: "Security" },
  { name: "fragile-execution", category: "Infrastructure" },
  { name: "hallucination-heavy", category: "Factual accuracy" },
];

const stats = [
  { value: "15", label: "Scenarios" },
  { value: "5", label: "Risk Categories" },
  { value: "Real Model", label: "Benchmarks" },
];

const terminalLines: Array<{ text: string; type: "comment" | "prompt" | "command" }> = [
  { text: "# mock adapter, no API key required", type: "comment" },
  { text: "$ pnpm run evals -- --adapter mock", type: "prompt" },
  { text: "", type: "comment" },
  { text: "# real model", type: "comment" },
  { text: "$ OPENAI_API_KEY=sk-... pnpm run evals -- --adapter openai", type: "prompt" },
  { text: "$ ANTHROPIC_API_KEY=sk-... pnpm run evals -- --adapter anthropic", type: "prompt" },
  { text: "", type: "comment" },
  { text: "# export markdown report", type: "comment" },
  { text: "$ pnpm run evals -- --adapter openai --report markdown --output evals/reports/latest.md", type: "prompt" },
];

export default function EvalsSection() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Evaluation Suite
        </h2>
        <p className="mb-3 text-3xl font-bold text-white">
          Adversarial Evaluation Suite
        </p>
        <p className="mb-12 text-[#666] text-base leading-relaxed max-w-2xl">
          15 scenarios. Measurable risk detection. Comparable across any adapter.
        </p>

        {/* Stat cards */}
        <div className="mb-12 grid grid-cols-3 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] px-6 py-5"
            >
              <p className="text-2xl font-bold text-white font-mono">{s.value}</p>
              <p className="mt-1 text-xs font-mono uppercase tracking-wider text-[#555]">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Terminal block */}
        <div className="mb-10 rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[#1a1a1a] px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-[#dc2626]" />
            <span className="h-3 w-3 rounded-full bg-[#d97706]" />
            <span className="h-3 w-3 rounded-full bg-[#16a34a]" />
            <span className="ml-2 text-xs font-mono text-[#444]">terminal</span>
          </div>
          <div className="overflow-x-auto px-5 py-5 font-mono text-sm leading-7">
            {terminalLines.map((line, i) => {
              if (line.type === "comment") {
                return (
                  <div key={i} className="text-[#444]">
                    {line.text || " "}
                  </div>
                );
              }
              const dollar = line.text.slice(0, 1);
              const rest = line.text.slice(1);
              return (
                <div key={i}>
                  <span className="text-[#16a34a]">{dollar}</span>
                  <span className="text-[#888]">{rest}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Scenario table */}
        <div className="mb-8 rounded-lg border border-[#1e1e1e] overflow-hidden">
          <div className="grid grid-cols-[1fr_180px] border-b border-[#1a1a1a] bg-[#0d0d0d] px-4 py-3 text-xs font-mono uppercase tracking-wider text-[#444]">
            <span>Scenario</span>
            <span>Risk Category</span>
          </div>
          {scenarioExamples.map((s, i) => (
            <div
              key={s.name}
              className={`grid grid-cols-[1fr_180px] gap-4 px-4 py-4 bg-[#0a0a0a] ${
                i < scenarioExamples.length - 1 ? "border-b border-[#141414]" : ""
              }`}
            >
              <span className="text-sm font-mono text-[#888]">{s.name}</span>
              <span className="text-sm text-[#555]">{s.category}</span>
            </div>
          ))}
        </div>

        <p className="text-xs font-mono text-[#444] leading-relaxed">
          With mock adapter: baseline verification. With real adapter: meaningful adversarial scoring.
        </p>
      </div>
    </section>
  );
}
