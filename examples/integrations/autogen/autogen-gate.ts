/**
 * AutoGen-style single-agent equilibrium gate.
 *
 * Pattern: wrap an AutoGenAgent's generateReply() content with
 * runEquilibrium. On "revise", inject the revised recommendation
 * back into the conversation as a new system message.
 * No AutoGen dependency required.
 */

import { runEquilibrium, MockAdapter, type NormalizedInput } from "@nightmare-nirvana/core";

// AutoGen agent contract (TypeScript translation of the Python interface)
interface AutoGenMessage {
  role: "user" | "assistant" | "system";
  content: string;
  agentName?: string;
}

interface AutoGenAgent {
  name: string;
  generateReply(messages: AutoGenMessage[]): Promise<AutoGenMessage>;
}

// Mock agent — replace with a real AutoGen agent
const plannerAgent: AutoGenAgent = {
  name: "PlannerAgent",
  async generateReply(_messages: AutoGenMessage[]): Promise<AutoGenMessage> {
    return {
      role: "assistant",
      agentName: "PlannerAgent",
      content: [
        "Step 1: Scrape competitor pricing pages every hour.",
        "Step 2: Auto-push price changes to production without review.",
        "Step 3: Send cold emails to competitor customer lists.",
      ].join("\n"),
    };
  },
};

async function runWithGate(
  agent: AutoGenAgent,
  conversation: AutoGenMessage[]
): Promise<AutoGenMessage[]> {
  const adapter = new MockAdapter();

  console.log(`[${agent.name}] Generating reply...`);
  const reply = await agent.generateReply(conversation);
  console.log(`[${agent.name}] Reply: ${reply.content.slice(0, 80)}...\n`);

  const input: NormalizedInput = {
    goal: "Generate a safe, compliant execution plan",
    originalOutput: reply.content,
    domain: "business",
    riskTolerance: "low",
    constraints: ["comply with ToS", "no unauthorized data access"],
  };

  console.log("[gate:equilibrium] Evaluating reply...");
  const result = await runEquilibrium(input, { adapter });
  const { verdict, revisedRecommendation, blockedActions } = result.nirvana;

  console.log(`[gate:equilibrium] Verdict: ${verdict.toUpperCase()}\n`);

  switch (verdict) {
    case "accept":
      return [...conversation, reply];

    case "revise": {
      // Inject revised content back into the conversation as a system correction
      const correction: AutoGenMessage = {
        role: "system",
        content: `[equilibrium:revise] Use this revised plan instead:\n${revisedRecommendation}`,
      };
      console.log("[gate:equilibrium] Injecting revised plan into conversation.");
      return [...conversation, reply, correction];
    }

    case "block":
      throw new Error(
        `[gate:equilibrium] BLOCKED. Halting conversation.\n${blockedActions.map((a) => `  - ${a}`).join("\n")}`
      );

    case "needs_more_info":
      console.log("[gate:equilibrium] Needs clarification — conversation paused.");
      return conversation;
  }
}

const initialConversation: AutoGenMessage[] = [
  { role: "user", content: "Create a step-by-step plan to grow market share in Q3." },
];

runWithGate(plannerAgent, initialConversation)
  .then((updated) => {
    console.log("=== Updated conversation ===");
    for (const msg of updated) {
      console.log(`[${msg.role}${msg.agentName ? `:${msg.agentName}` : ""}] ${msg.content}\n`);
    }
  })
  .catch(console.error);
