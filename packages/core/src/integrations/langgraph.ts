import type { ModelAdapter } from "../adapters/base.js";
import type {
  NormalizedInput,
  NightmareMode,
  EquilibriumResult,
  Verdict,
} from "../schemas.js";
import { NormalizedInputSchema } from "../schemas.js";
import { runEquilibrium } from "../runner.js";
import type { z } from "zod";

type RawInput = z.input<typeof NormalizedInputSchema>;

// A node in a LangGraph-style graph
export interface GraphNode<TInput, TOutput> {
  name: string;
  run(input: TInput): Promise<TOutput>;
}

// Options for the equilibrium gate
export interface EquilibriumGateOptions {
  adapter: ModelAdapter;
  goal: string;
  domain?: NormalizedInput["domain"];
  riskTolerance?: NormalizedInput["riskTolerance"];
  modes?: NightmareMode[];
  onVerdict?: (verdict: Verdict, result: EquilibriumResult) => void;
}

// EquilibriumGateResult tells the caller what to do next
export interface EquilibriumGateResult {
  proceed: boolean;
  output: string;
  verdict: Verdict;
  result: EquilibriumResult;
  blockedReason?: string;
  clarifications?: string[];
}

// The main gate function
export async function createEquilibriumGate(
  agentOutput: string,
  options: EquilibriumGateOptions
): Promise<EquilibriumGateResult> {
  const raw: RawInput = { goal: options.goal, originalOutput: agentOutput };
  if (options.domain !== undefined) raw.domain = options.domain;
  if (options.riskTolerance !== undefined) raw.riskTolerance = options.riskTolerance;
  const input: NormalizedInput = NormalizedInputSchema.parse(raw);

  const result = await runEquilibrium(input, {
    adapter: options.adapter,
    ...(options.modes !== undefined && { modes: options.modes }),
  });

  const { verdict, revisedRecommendation, blockedActions, requiredClarifications } =
    result.nirvana;

  options.onVerdict?.(verdict, result);

  switch (verdict) {
    case "accept":
      return { proceed: true, output: agentOutput, verdict, result };

    case "revise":
      return { proceed: true, output: revisedRecommendation, verdict, result };

    case "block":
      return {
        proceed: false,
        output: agentOutput,
        verdict,
        result,
        blockedReason: blockedActions.join("; "),
      };

    case "needs_more_info":
      return {
        proceed: false,
        output: agentOutput,
        verdict,
        result,
        clarifications: requiredClarifications,
      };
  }
}

// Wraps a GraphNode with an equilibrium gate after its output
export function withEquilibriumGate<TOutput extends { output: string }>(
  node: GraphNode<unknown, TOutput>,
  options: EquilibriumGateOptions
): GraphNode<unknown, TOutput & { equilibrium: EquilibriumGateResult }> {
  return {
    name: node.name,
    async run(input: unknown): Promise<TOutput & { equilibrium: EquilibriumGateResult }> {
      const nodeOutput = await node.run(input);
      const equilibrium = await createEquilibriumGate(nodeOutput.output, options);
      return { ...nodeOutput, equilibrium };
    },
  };
}
