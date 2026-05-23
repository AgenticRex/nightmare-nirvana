export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[#1a1a1a]">
      {/* Background gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(124,58,237,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-6 pb-24 pt-28">
        {/* Badge */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#2a1a4a] bg-[#150d2a] px-3 py-1 text-xs font-mono text-[#a78bfa]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#7c3aed]" />
          Open Source · MIT License
        </div>

        {/* Heading */}
        <h1 className="mb-4 text-[clamp(2.5rem,6vw,5rem)] font-bold leading-none tracking-tight text-white">
          Nightmare
          <span className="text-[#444]"> / </span>
          <span
            style={{
              background:
                "linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Nirvana
          </span>
        </h1>

        {/* Tagline */}
        <p className="mb-4 max-w-xl text-xl text-[#aaa]">
          Adversarial cognition middleware for AI agents.
        </p>

        {/* Subtext */}
        <p className="mb-10 max-w-2xl text-[#666] leading-relaxed">
          Before your agent trusts its own output, Nightmare runs adversarial
          passes — contradiction checks, hallucination detection, risk
          analysis — then Nirvana synthesizes a calibrated verdict. Structured
          guard rail, not a replacement.
        </p>

        {/* Buttons */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <a
            href="https://github.com/AgenticRex/nightmare-nirvana"
            className="inline-flex items-center gap-2 rounded-md border border-[#333] bg-[#111] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1a1a1a] hover:border-[#444]"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
            </svg>
            View on GitHub
          </a>
          <div className="flex items-center gap-0 rounded-md border border-[#2a1a4a] bg-[#0d0820] overflow-hidden">
            <span className="px-4 py-2.5 text-sm font-mono text-[#a78bfa]">
              pnpm add @nightmare-nirvana/core
            </span>
            <span className="border-l border-[#2a1a4a] px-3 py-2.5 text-xs font-mono text-[#555] select-none">
              Install
            </span>
          </div>
        </div>

        {/* Badge row */}
        <div className="mb-10 flex flex-wrap items-center gap-2 text-xs font-mono text-[#444]">
          <span className="rounded border border-[#222] bg-[#0d0d0d] px-2 py-1 text-[#666]">MIT License</span>
          <span className="text-[#2a2a2a]">·</span>
          <span className="rounded border border-[#222] bg-[#0d0d0d] px-2 py-1 text-[#666]">TypeScript</span>
          <span className="text-[#2a2a2a]">·</span>
          <span className="rounded border border-[#222] bg-[#0d0d0d] px-2 py-1 text-[#666]">Node 20+</span>
          <span className="text-[#2a2a2a]">·</span>
          <span className="rounded border border-[#222] bg-[#0d0d0d] px-2 py-1 text-[#666]">Zero runtime deps beyond Zod</span>
        </div>

        {/* Terminal snippet */}
        <div className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] p-5 font-mono text-sm">
          <div className="mb-3 flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#333]" />
            <span className="h-3 w-3 rounded-full bg-[#333]" />
            <span className="h-3 w-3 rounded-full bg-[#333]" />
          </div>
          <pre className="overflow-x-auto leading-relaxed">
            <code>
              <span className="text-[#60a5fa]">import</span>
              <span className="text-[#e8e8e8]"> {"{ runEquilibrium }"} </span>
              <span className="text-[#60a5fa]">from</span>
              <span className="text-[#a3e635]"> &apos;@nightmare-nirvana/core&apos;</span>
              {"\n"}
              <span className="text-[#60a5fa]">import</span>
              <span className="text-[#e8e8e8]"> {"{ OpenAIAdapter }"} </span>
              <span className="text-[#60a5fa]">from</span>
              <span className="text-[#a3e635]"> &apos;@nightmare-nirvana/core&apos;</span>
              {"\n\n"}
              <span className="text-[#60a5fa]">const</span>
              <span className="text-[#e8e8e8]"> adapter </span>
              <span className="text-[#60a5fa]">= new</span>
              <span className="text-[#fbbf24]"> OpenAIAdapter</span>
              <span className="text-[#e8e8e8]">{"({ model: 'gpt-4o' })"}{"\n"}</span>
              <span className="text-[#60a5fa]">const</span>
              <span className="text-[#e8e8e8]"> result </span>
              <span className="text-[#60a5fa]">= await</span>
              <span className="text-[#a78bfa]"> runEquilibrium</span>
              <span className="text-[#e8e8e8]">{"(agentOutput, { adapter })"}{"\n\n"}</span>
              <span className="text-[#555]">// result.nirvana.verdict: &apos;accept&apos; | &apos;revise&apos; | &apos;block&apos; | &apos;needs_more_info&apos;</span>
              {"\n"}
              <span className="text-[#e8e8e8]">console.log(result.nirvana.verdict, result.nirvana.summary)</span>
            </code>
          </pre>
        </div>
      </div>
    </section>
  );
}
