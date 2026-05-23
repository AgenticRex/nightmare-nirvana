const problems = [
  {
    title: "AI systems dream",
    body: "Agent outputs are generated fast and optimistically. Internal consistency is prioritized over external accuracy. The model never questions its own answer.",
    tag: "Problem",
    tagColor: "#dc2626",
  },
  {
    title: "Dreams hallucinate",
    body: "Hidden assumptions accumulate. Claims go unverified. Confident language masks brittle foundations. Errors compound silently across agent chains.",
    tag: "Problem",
    tagColor: "#dc2626",
  },
  {
    title: "No challenge layer",
    body: "Outputs travel directly from generation to execution. There is no structured adversarial pass between the model and the action it triggers.",
    tag: "Problem",
    tagColor: "#dc2626",
  },
];

const solutions = [
  {
    title: "Nightmare attacks",
    body: "Seven specialized adversarial passes run before any output is trusted. Each mode targets a different failure class: hallucinations, contradictions, logic gaps, risk blindspots.",
    tag: "Solution",
    tagColor: "#16a34a",
  },
  {
    title: "Nirvana synthesizes",
    body: "Critiques are weighed and balanced into a single structured verdict. Risk-adjusted, not majority-rules. Ambiguity is named, not papered over.",
    tag: "Solution",
    tagColor: "#16a34a",
  },
  {
    title: "Gate before execute",
    body: "Nightmare/Nirvana is middleware, not a replacement. It runs between generation and execution, returning a verdict the caller acts on. Zero framework coupling.",
    tag: "Solution",
    tagColor: "#16a34a",
  },
];

function Card({
  title,
  body,
  tag,
  tagColor,
}: {
  title: string;
  body: string;
  tag: string;
  tagColor: string;
}) {
  return (
    <div className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] p-6">
      <div
        className="mb-3 inline-block rounded px-2 py-0.5 text-xs font-mono uppercase tracking-wider"
        style={{ color: tagColor, background: `${tagColor}14` }}
      >
        {tag}
      </div>
      <h3 className="mb-2 text-base font-semibold text-white">{title}</h3>
      <p className="text-sm leading-relaxed text-[#666]">{body}</p>
    </div>
  );
}

export default function WhySection() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Rationale
        </h2>
        <p className="mb-14 text-3xl font-bold text-white">
          Why Adversarial Cognition
        </p>

        <div className="grid gap-4 sm:grid-cols-3">
          {problems.map((p) => (
            <Card key={p.title} {...p} />
          ))}
        </div>

        {/* Divider with arrow */}
        <div className="my-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-[#1e1e1e]" />
          <div className="flex items-center gap-2 rounded-full border border-[#1e1e1e] bg-[#111] px-4 py-1.5 text-xs font-mono text-[#444]">
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 1v8M3 7l3 4 3-4"
                stroke="#444"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            adversarial layer
          </div>
          <div className="h-px flex-1 bg-[#1e1e1e]" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {solutions.map((s) => (
            <Card key={s.title} {...s} />
          ))}
        </div>
      </div>
    </section>
  );
}
