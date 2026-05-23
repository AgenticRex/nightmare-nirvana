const steps = [
  {
    number: "01",
    title: "Install",
    language: "bash",
    code: `pnpm add @nightmare-nirvana/core`,
  },
  {
    number: "02",
    title: "Review an output",
    language: "ts",
    code: `import { runEquilibrium, MockAdapter } from "@nightmare-nirvana/core";

const { nirvana } = await runEquilibrium(
  { goal: "Launch SaaS in 30 days", originalOutput: agentPlan },
  { adapter: new MockAdapter() }
);

console.log(nirvana.verdict); // "revise"`,
  },
  {
    number: "03",
    title: "Gate before execution",
    language: "ts",
    code: `if (nirvana.verdict === "block") throw new Error("Plan blocked");
const safe = nirvana.verdict === "revise"
  ? nirvana.revisedRecommendation
  : agentPlan;`,
  },
];

const cliCommands = [
  {
    cmd: "npx nightmare-nirvana init",
    comment: "# scaffold into your project",
  },
  {
    cmd: "npx nightmare-nirvana review ./plan.json --adapter mock",
    comment: "# review a plan file",
  },
];

export default function InstallSection() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Quick Start
        </h2>
        <p className="mb-10 text-3xl font-bold text-white">
          Get Started in 60 Seconds
        </p>

        {/* Steps */}
        <div className="space-y-4 mb-10">
          {steps.map(({ number, title, language, code }) => (
            <div
              key={number}
              className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] overflow-hidden"
            >
              <div className="flex items-center gap-3 border-b border-[#1a1a1a] px-5 py-3">
                <span className="font-mono text-sm font-bold text-[#7c3aed]">
                  {number}
                </span>
                <span className="font-mono text-sm text-[#888]">{title}</span>
                <span className="ml-auto font-mono text-xs text-[#333]">
                  {language}
                </span>
              </div>
              <pre className="overflow-x-auto px-5 py-4 text-sm font-mono leading-relaxed">
                <code
                  className={
                    language === "bash" ? "text-[#a3e635]" : "text-[#c8c8c8]"
                  }
                >
                  {language === "bash" ? (
                    <>
                      <span className="text-[#7c3aed] select-none">$ </span>
                      {code}
                    </>
                  ) : (
                    code
                  )}
                </code>
              </pre>
            </div>
          ))}
        </div>

        {/* CLI alternative */}
        <div className="rounded-lg border border-[#1e1e1e] bg-[#080808] overflow-hidden">
          <div className="flex items-center gap-2 border-b border-[#1a1a1a] px-5 py-3">
            <span className="h-3 w-3 rounded-full bg-[#222]" />
            <span className="h-3 w-3 rounded-full bg-[#222]" />
            <span className="h-3 w-3 rounded-full bg-[#222]" />
            <span className="ml-2 font-mono text-xs text-[#444]">
              Or use the CLI:
            </span>
          </div>
          <div className="space-y-3 px-5 py-4 font-mono">
            {cliCommands.map(({ cmd, comment }, i) => (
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
      </div>
    </section>
  );
}
