const commands = [
  {
    cmd: "nightmare-nirvana review ./plan.json --adapter mock",
    comment: "# review with mock adapter (no LLM cost)",
  },
  {
    cmd: "nightmare-nirvana review ./plan.json --adapter openai --json",
    comment: "# output structured JSON",
  },
  {
    cmd: "nightmare-nirvana review ./plan.json --modes contradiction_check,hallucination_check",
    comment: "# run specific modes only",
  },
];

const sampleOutput = `{
  "verdict": "revise",
  "summary": "Output contains 2 unverified factual claims and 1 logical gap.",
  "confidence": 0.71,
  "critiques": [
    {
      "mode": "hallucination_check",
      "severity": "high",
      "finding": "Claim about Q3 revenue growth lacks cited source.",
      "suggestion": "Verify against financial records before proceeding."
    },
    {
      "mode": "contradiction_check",
      "severity": "medium",
      "finding": "Step 4 assumes resource availability contradicted by Step 2.",
      "suggestion": "Resolve resource conflict before execution."
    },
    {
      "mode": "logic_critique",
      "severity": "low",
      "finding": "Conclusion does not follow from premises in section 3.",
      "suggestion": "Add intermediate reasoning step."
    }
  ]
}`;

export default function CliSection() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Command Line
        </h2>
        <p className="mb-10 text-3xl font-bold text-white">CLI</p>

        {/* Commands */}
        <div className="mb-6 rounded-lg border border-[#1e1e1e] bg-[#080808] p-6 font-mono">
          <div className="mb-4 flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#222]" />
            <span className="h-3 w-3 rounded-full bg-[#222]" />
            <span className="h-3 w-3 rounded-full bg-[#222]" />
            <span className="ml-2 text-xs text-[#333]">terminal</span>
          </div>
          <div className="space-y-4">
            {commands.map(({ cmd, comment }, i) => (
              <div key={i}>
                <div className="text-xs text-[#444] mb-1">{comment}</div>
                <div className="flex items-start gap-2">
                  <span className="text-[#7c3aed] select-none">$</span>
                  <code className="text-sm text-[#a3e635] break-all">{cmd}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sample output */}
        <div className="rounded-lg border border-[#1e1e1e] bg-[#080808] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#1a1a1a] px-4 py-2.5">
            <span className="text-xs font-mono text-[#444]">
              sample output — verdict: revise
            </span>
            <span className="rounded bg-[#1a0e0e] px-2 py-0.5 text-xs font-mono text-[#dc2626] border border-[#2a1010]">
              revise
            </span>
          </div>
          <pre className="overflow-x-auto p-5 text-xs font-mono leading-relaxed text-[#888]">
            <code>{sampleOutput}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
