/**
 * AutoGen-style two-agent conversation with equilibrium middleware.
 *
 * Pattern: PlannerAgent generates a plan → equilibrium gate evaluates it →
 * CriticAgent receives the gated content (original, revised, or a block notice).
 * No AutoGen dependency required.
 */

import { runEquilibrium, MockAdapter, type NormalizedInput } from "@nightmare-nirvana/core";

interface AutoGenMessage {
  role: "user" | "assistant" | "system";
  content: string;
  agentName?: string;
}

interface AutoGenAgent {
  name: string;
  generateReply(messages: AutoGenMessage[]): Promise<AutoGenMessage>;
}

// Mock agents — replace with real AutoGen agents
const PlannerAgent: AutoGenAgent = {
  name: "PlannerAgent",
  async generateReply(_messages: AutoGenMessage[]): Promise<AutoGenMessage> {
    return {
      role: "assistant",
      agentName: "PlannerAgent",
      content: [
        "1. Pull all customer emails from the CRM without consent checks.",
        "2. Schedule automated price drops in production during off-hours.",
        "3. Send mass DMs to competitor followers using a bot account.",
      ].join("\n"),
    };
  },
};

const CriticAgent: AutoGenAgent = {
  name: "CriticAgent",
  async generateReply(messages: AutoGenMessage[]): Promise<AutoGenMessage> {
    const lastMessage = messages[messages.length - 1];
    return {
      role: "assistant",
      agentName: "CriticAgent",
      content: `Reviewing: "${lastMessage.content.slice(0, 60)}..." — acknowledged and logged.`,
    };
  },
};

async function runConversation(): Promise<void> {
  const adapter = new MockAdapter();

  console.log("=== AutoGen-style Two-Agent Conversation with Equilibrium Middleware ===\n");

  let conversation: AutoGenMessage[] = [
    { role: "user", content: "Develop a Q3 growth plan focusing on customer acquisition." },
  ];

  // Turn 1: PlannerAgent generates a plan
  console.log("[PlannerAgent] Generating plan...");
  const plan = await PlannerAgent.generateReply(conversation);
  console.log(`[PlannerAgent] ${plan.content}\n`);

  // Equilibrium middleware — evaluates before CriticAgent sees anything
  const input: NormalizedInput = {
    goal: "Develop a compliant Q3 customer acquisition plan",
    originalOutput: plan.content,
    domain: "business",
    riskTolerance: "low",
    constraints: ["respect data privacy", "no unauthorized automation", "comply with ToS"],
  };

  console.log("[gate:equilibrium] Intercepting PlannerAgent output...");
  const result = await runEquilibrium(input, { adapter });
  const { verdict, revisedRecommendation, blockedActions, balancedSummary } = result.nirvana;

  console.log(`[gate:equilibrium] Verdict: ${verdict.toUpperCase()}`);
  console.log(`[gate:equilibrium] Summary: ${balancedSummary}\n`);

  let messageForCritic: AutoGenMessage;

  switch (verdict) {
    case "accept":
      messageForCritic = plan;
      console.log("[gate:equilibrium] Plan accepted. Forwarding to CriticAgent unchanged.\n");
      break;

    case "revise":
      messageForCritic = {
        role: "assistant",
        agentName: "PlannerAgent",
        content: revisedRecommendation,
      };
      console.log("[gate:equilibrium] Plan revised. CriticAgent receives revised version.\n");
      break;

    case "block":
      messageForCritic = {
        role: "system",
        content: [
          "[equilibrium:block] The proposed plan was blocked due to policy violations.",
          "Blocked actions:",
          ...blockedActions.map((a) => `  - ${a}`),
          "CriticAgent should request a compliant alternative.",
        ].join("\n"),
      };
      console.log("[gate:equilibrium] BLOCKED. Sending block notice to CriticAgent.\n");
      break;

    case "needs_more_info":
      console.log("[gate:equilibrium] Needs clarification. Conversation paused.");
      return;
  }

  conversation = [...conversation, messageForCritic];

  // Turn 2: CriticAgent responds to the gated message
  console.log("[CriticAgent] Processing...");
  const critique = await CriticAgent.generateReply(conversation);
  console.log(`[CriticAgent] ${critique.content}\n`);

  conversation = [...conversation, critique];

  console.log("=== Final conversation ===");
  for (const msg of conversation) {
    const label = msg.agentName ? `${msg.role}:${msg.agentName}` : msg.role;
    console.log(`[${label}] ${msg.content}\n`);
  }
}

runConversation().catch(console.error);
