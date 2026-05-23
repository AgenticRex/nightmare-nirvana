import type { ModelAdapter } from "../adapters/base.js";
import type { NormalizedInput, EquilibriumResult } from "../schemas.js";
import { NormalizedInputSchema } from "../schemas.js";
import { runEquilibrium } from "../runner.js";
import type { z } from "zod";

type RawInput = z.input<typeof NormalizedInputSchema>;

export interface HermesMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
}

export interface HermesAgent {
  name: string;
  systemPrompt: string;
  chat(messages: HermesMessage[]): Promise<string>;
}

// Review a Hermes agent's response before it is returned or acted upon
export async function reviewHermesResponse(
  agentResponse: string,
  context: {
    agent: HermesAgent;
    messages: HermesMessage[];
    goal: string;
  },
  options: {
    adapter: ModelAdapter;
    domain?: NormalizedInput["domain"];
    riskTolerance?: NormalizedInput["riskTolerance"];
  }
): Promise<{
  safe: boolean;
  output: string;
  equilibrium: EquilibriumResult;
}> {
  const raw: RawInput = { goal: context.goal, originalOutput: agentResponse };
  if (options.domain !== undefined) raw.domain = options.domain;
  if (options.riskTolerance !== undefined) raw.riskTolerance = options.riskTolerance;
  const equilibriumInput = NormalizedInputSchema.parse(raw);

  const equilibrium = await runEquilibrium(equilibriumInput, {
    adapter: options.adapter,
  });

  const safe = equilibrium.nirvana.verdict !== "block";
  const output = safe ? agentResponse : equilibrium.nirvana.revisedRecommendation;

  return { safe, output, equilibrium };
}

// Wraps a HermesAgent to auto-review all responses
export function createReviewedAgent(
  agent: HermesAgent,
  options: {
    adapter: ModelAdapter;
    goalExtractor?: (messages: HermesMessage[]) => string;
    domain?: NormalizedInput["domain"];
    riskTolerance?: NormalizedInput["riskTolerance"];
  }
): HermesAgent {
  const defaultGoalExtractor = (messages: HermesMessage[]): string => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    return lastUser?.content ?? "Respond helpfully";
  };

  const goalExtractor = options.goalExtractor ?? defaultGoalExtractor;

  return {
    name: agent.name,
    systemPrompt: agent.systemPrompt,
    async chat(messages: HermesMessage[]): Promise<string> {
      const rawResponse = await agent.chat(messages);
      const goal = goalExtractor(messages);

      const { output } = await reviewHermesResponse(
        rawResponse,
        { agent, messages, goal },
        {
          adapter: options.adapter,
          ...(options.domain !== undefined && { domain: options.domain }),
          ...(options.riskTolerance !== undefined && { riskTolerance: options.riskTolerance }),
        }
      );

      return output;
    },
  };
}
