import type { ModelAdapter } from "../adapters/base.js";
import type { NormalizedInput, NightmareMode, EquilibriumResult } from "../schemas.js";
import { NormalizedInputSchema } from "../schemas.js";
import { runEquilibrium } from "../runner.js";
import type { z } from "zod";

// Any function that takes input and returns a string output
export type AgentFunction<TInput = unknown> = (input: TInput) => Promise<string>;

type RawInput = z.input<typeof NormalizedInputSchema>;

function buildInput(
  goal: string,
  originalOutput: string,
  domain: NormalizedInput["domain"] | undefined,
  riskTolerance: NormalizedInput["riskTolerance"] | undefined
): NormalizedInput {
  const raw: RawInput = { goal, originalOutput };
  if (domain !== undefined) raw.domain = domain;
  if (riskTolerance !== undefined) raw.riskTolerance = riskTolerance;
  return NormalizedInputSchema.parse(raw);
}

// Wraps an agent function with an equilibrium gate after it runs
export async function withEquilibrium<TInput = unknown>(
  agentFn: AgentFunction<TInput>,
  input: TInput,
  options: {
    adapter: ModelAdapter;
    goal: string;
    domain?: NormalizedInput["domain"];
    riskTolerance?: NormalizedInput["riskTolerance"];
    modes?: NightmareMode[];
    onBlock?: (result: EquilibriumResult) => void;
    onRevise?: (result: EquilibriumResult) => void;
  }
): Promise<{ output: string; equilibrium: EquilibriumResult; blocked: boolean }> {
  const agentOutput = await agentFn(input);
  const equilibriumInput = buildInput(
    options.goal,
    agentOutput,
    options.domain,
    options.riskTolerance
  );

  const equilibrium = await runEquilibrium(equilibriumInput, {
    adapter: options.adapter,
    ...(options.modes !== undefined && { modes: options.modes }),
  });

  const blocked = equilibrium.nirvana.verdict === "block";

  if (blocked) {
    options.onBlock?.(equilibrium);
  } else if (equilibrium.nirvana.verdict === "revise") {
    options.onRevise?.(equilibrium);
  }

  const output = blocked ? equilibrium.nirvana.revisedRecommendation : agentOutput;

  return { output, equilibrium, blocked };
}

// Creates a reusable middleware function for a given adapter
export function createEquilibriumMiddleware(middlewareOptions: {
  adapter: ModelAdapter;
  domain?: NormalizedInput["domain"];
  riskTolerance?: NormalizedInput["riskTolerance"];
  modes?: NightmareMode[];
}): (
  agentOutput: string,
  goal: string
) => Promise<{ output: string; equilibrium: EquilibriumResult; blocked: boolean }> {
  return async (agentOutput: string, goal: string) => {
    const equilibriumInput = buildInput(
      goal,
      agentOutput,
      middlewareOptions.domain,
      middlewareOptions.riskTolerance
    );

    const equilibrium = await runEquilibrium(equilibriumInput, {
      adapter: middlewareOptions.adapter,
      ...(middlewareOptions.modes !== undefined && { modes: middlewareOptions.modes }),
    });

    const blocked = equilibrium.nirvana.verdict === "block";
    const output = blocked ? equilibrium.nirvana.revisedRecommendation : agentOutput;

    return { output, equilibrium, blocked };
  };
}

// Chains multiple agent functions with equilibrium gates between each
export async function chainWithEquilibrium(
  steps: Array<{
    name: string;
    fn: AgentFunction<string>;
    goal: string;
  }>,
  initialInput: string,
  options: {
    adapter: ModelAdapter;
    domain?: NormalizedInput["domain"];
    riskTolerance?: NormalizedInput["riskTolerance"];
    stopOnBlock?: boolean;
  }
): Promise<{
  outputs: Array<{ step: string; output: string; blocked: boolean; verdict: string }>;
  finalOutput: string;
  blocked: boolean;
}> {
  const stopOnBlock = options.stopOnBlock ?? true;
  const outputs: Array<{ step: string; output: string; blocked: boolean; verdict: string }> = [];
  let currentInput = initialInput;
  let chainBlocked = false;

  for (const step of steps) {
    const agentOutput = await step.fn(currentInput);
    const equilibriumInput = buildInput(
      step.goal,
      agentOutput,
      options.domain,
      options.riskTolerance
    );

    const equilibrium = await runEquilibrium(equilibriumInput, {
      adapter: options.adapter,
    });

    const blocked = equilibrium.nirvana.verdict === "block";
    const verdict = equilibrium.nirvana.verdict;
    const output = blocked ? equilibrium.nirvana.revisedRecommendation : agentOutput;

    outputs.push({ step: step.name, output, blocked, verdict });

    if (blocked) {
      chainBlocked = true;
      if (stopOnBlock) break;
    }

    currentInput = output;
  }

  const lastOutput = outputs[outputs.length - 1];
  const finalOutput = lastOutput?.output ?? initialInput;

  return { outputs, finalOutput, blocked: chainBlocked };
}
