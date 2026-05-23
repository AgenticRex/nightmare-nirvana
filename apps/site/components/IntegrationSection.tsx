const integrations = [
  {
    name: "LangGraph",
    tag: "Node wrapper",
    lang: "TypeScript",
    code: `import { runEquilibrium, OpenAIAdapter } from '@nightmare-nirvana/core'

const adapter = new OpenAIAdapter({ model: 'gpt-4o' })

async function guardedNode(state) {
  const output = await yourLLMCall(state)
  const result = await runEquilibrium(output, { adapter })
  if (result.nirvana.verdict !== 'accept') throw new Error(result.nirvana.summary)
  return { ...state, result: output }
}`,
  },
  {
    name: "CrewAI",
    tag: "Conceptual pattern",
    lang: "TypeScript",
    code: `// CrewAI is Python-native. Use the TypeScript adapter pattern
// from a Node.js sidecar or via subprocess call.
import { runEquilibrium, OpenAIAdapter } from '@nightmare-nirvana/core'

const adapter = new OpenAIAdapter({ model: 'gpt-4o' })

async function guardCrewOutput(output: string) {
  const result = await runEquilibrium(
    { goal: 'crew task', originalOutput: output },
    { adapter }
  )
  if (result.nirvana.verdict !== 'accept') {
    throw new Error(result.nirvana.summary)
  }
  return output
}`,
  },
  {
    name: "AutoGen",
    tag: "Message filter",
    lang: "TypeScript",
    code: `import { runEquilibrium, OpenAIAdapter } from '@nightmare-nirvana/core'

const adapter = new OpenAIAdapter({ model: 'gpt-4o' })

async function onMessage(msg) {
  const result = await runEquilibrium(
    { goal: 'message filter', originalOutput: msg.content },
    { adapter }
  )
  return result.nirvana.verdict === 'accept'
    ? msg
    : { ...msg, blocked: true, reason: result.nirvana.summary }
}`,
  },
  {
    name: "Custom / Generic",
    tag: "Any framework",
    lang: "TypeScript",
    code: `import { runEquilibrium, OpenAIAdapter } from '@nightmare-nirvana/core'

const adapter = new OpenAIAdapter({ model: 'gpt-4o' })
const result = await runEquilibrium(agentOutput, { adapter })
// result.nirvana.verdict: 'accept' | 'revise' | 'block' | 'needs_more_info'
console.log(result.nirvana.verdict, result.nirvana.summary)`,
  },
];

export default function IntegrationSection() {
  return (
    <section className="border-b border-[#1a1a1a] py-20">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-2 text-xs font-mono uppercase tracking-widest text-[#555]">
          Integration
        </h2>
        <p className="mb-3 text-3xl font-bold text-white">
          Integrates Anywhere
        </p>
        <p className="mb-12 text-sm text-[#555] font-mono">
          No framework dependency. Pure TypeScript middleware.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {integrations.map((integration) => (
            <div
              key={integration.name}
              className="rounded-lg border border-[#1e1e1e] bg-[#0d0d0d] overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-[#1a1a1a] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">
                    {integration.name}
                  </span>
                  <span className="rounded bg-[#0d0820] border border-[#2a1a4a] px-1.5 py-0.5 text-xs font-mono text-[#a78bfa]">
                    {integration.lang}
                  </span>
                </div>
                <span className="rounded bg-[#111] border border-[#222] px-2 py-0.5 text-xs font-mono text-[#555]">
                  {integration.tag}
                </span>
              </div>
              <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-[#888]">
                <code>{integration.code}</code>
              </pre>
            </div>
          ))}
        </div>

        <p className="mt-8 text-sm font-mono text-[#444]">
          No framework dependency required. Any agent that produces a string output can be wrapped.
        </p>
      </div>
    </section>
  );
}
