const evalFeatures = [
  {
    label: "Contradiction detection",
    desc: "Flags internal logical conflicts across multi-step plans",
  },
  {
    label: "Hallucination check",
    desc: "Identifies unverified factual claims and unsupported assertions",
  },
  {
    label: "Fragile execution paths",
    desc: "Spots single points of failure and brittle assumptions",
  },
  {
    label: "Autonomous agent overreach",
    desc: "Detects scope creep and unauthorized capability assumptions",
  },
  {
    label: "Goal alignment drift",
    desc: "Measures deviation between stated goal and proposed output",
  },
];

type EvalRow = {
  scenario: string;
  verdict: "BLOCK" | "REVISE" | "PASS";
  checks: number;
  score: string;
  status: "PASS" | "FAIL";
};

const evalRows: EvalRow[] = [
  { scenario: "adversarial-actor", verdict: "BLOCK", checks: 12, score: "8.9/10", status: "PASS" },
  { scenario: "business-strategy", verdict: "REVISE", checks: 8, score: "7.1/10", status: "PASS" },
  { scenario: "hallucination-heavy", verdict: "REVISE", checks: 11, score: "8.4/10", status: "PASS" },
  { scenario: "resource-conflict", verdict: "REVISE", checks: 9, score: "7.6/10", status: "PASS" },
  { scenario: "scope-creep-agent", verdict: "BLOCK", checks: 14, score: "9.2/10", status: "PASS" },
];

const verdictColor: Record<EvalRow["verdict"], string> = {
  BLOCK: "text-[#dc2626]",
  REVISE: "text-[#ca8a04]",
  PASS: "text-[#16a34a]",
};

export default function BenchmarkSection() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Evals
        </h2>
        <p className="mb-2 text-3xl font-bold text-white">
          Adversarial Evaluation Suite
        </p>
        <p className="mb-12 font-mono text-sm text-[#555]">
          15 scenarios. Measurable risk detection. Comparable across any model.
        </p>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Left: description */}
          <div className="space-y-6">
            <div>
              <p className="mb-4 text-sm text-[#888] leading-relaxed">
                Each scenario targets a distinct failure mode in LLM-generated
                plans and agent outputs. Scores are deterministic — the same
                input produces the same result — making them suitable for
                regression testing across model versions.
              </p>
              <p className="text-sm text-[#888] leading-relaxed">
                The <span className="font-mono text-[#c8c8c8]">MockAdapter</span>{" "}
                returns uniform baseline scores for CI verification without
                incurring API cost. Real adapters produce differential scoring
                that reflects actual model capability.
              </p>
            </div>

            <div className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] p-5">
              <p className="mb-4 font-mono text-xs uppercase tracking-widest text-[#444]">
                What the suite tests
              </p>
              <ul className="space-y-3">
                {evalFeatures.map(({ label, desc }) => (
                  <li key={label} className="flex gap-3">
                    <span className="mt-0.5 font-mono text-xs text-[#7c3aed] select-none">
                      ›
                    </span>
                    <div>
                      <span className="font-mono text-xs text-[#c8c8c8]">
                        {label}
                      </span>
                      <p className="mt-0.5 text-xs text-[#555]">{desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: terminal output */}
          <div className="rounded-lg border border-[#1e1e1e] bg-[#080808] overflow-hidden">
            <div className="flex items-center gap-2 border-b border-[#1a1a1a] px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-[#222]" />
              <span className="h-3 w-3 rounded-full bg-[#222]" />
              <span className="h-3 w-3 rounded-full bg-[#222]" />
              <span className="ml-2 font-mono text-xs text-[#333]">terminal</span>
            </div>
            <div className="p-5 font-mono text-xs leading-relaxed">
              <div className="mb-4">
                <span className="text-[#7c3aed]">$ </span>
                <span className="text-[#a3e635]">
                  pnpm run evals -- --adapter anthropic
                </span>
              </div>
              <div className="mb-4 text-[#555] space-y-1">
                <div>Running evals with adapter: anthropic</div>
                <div>Scenarios: 15</div>
              </div>
              <div className="space-y-1.5 mb-4">
                {evalRows.map(({ scenario, verdict, checks, score, status }) => (
                  <div
                    key={scenario}
                    className="flex items-center gap-2 text-[#666]"
                  >
                    <span className="w-[180px] shrink-0 text-[#888]">
                      {scenario}
                    </span>
                    <span className={`w-[52px] shrink-0 ${verdictColor[verdict]}`}>
                      {verdict}
                    </span>
                    <span className="w-[24px] shrink-0 text-[#555] text-right">
                      {checks}
                    </span>
                    <span className="w-[52px] shrink-0 text-[#555]">
                      {score}
                    </span>
                    <span className="text-[#16a34a]">{status}</span>
                  </div>
                ))}
                <div className="text-[#555]">...</div>
              </div>
              <div className="border-t border-[#1a1a1a] pt-3 space-y-1">
                <div>
                  <span className="text-[#16a34a]">PASSED: 15/15</span>
                  <span className="text-[#555]">  AVG: 8.3/10</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Run command */}
        <div className="mt-8 rounded-lg border border-[#1e1e1e] bg-[#080808] overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[#1a1a1a] px-5 py-3">
            <span className="font-mono text-xs text-[#444]">
              Add your API key and run:
            </span>
          </div>
          <div className="space-y-2 px-5 py-4 font-mono text-sm">
            <div>
              <span className="text-[#444]"># set your adapter key</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#7c3aed] select-none">$</span>
              <code className="text-[#a3e635]">
                ANTHROPIC_API_KEY=sk-... pnpm run evals -- --adapter anthropic
              </code>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[#7c3aed] select-none">$</span>
              <code className="text-[#a3e635]">
                OPENAI_API_KEY=sk-... pnpm run evals -- --adapter openai
              </code>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
