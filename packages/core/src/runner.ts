import {
  NormalizedInputSchema,
  EquilibriumResultSchema,
  NIGHTMARE_MODES,
  VERSION,
  type NormalizedInput,
  type EquilibriumResult,
  type NightmareMode,
} from "./schemas.js";
import type { ModelAdapter } from "./adapters/base.js";
import { runNightmare, type RunNightmareOptions } from "./nightmare.js";
import { runNirvana } from "./nirvana.js";

export interface RunEquilibriumOptions {
  adapter: ModelAdapter;
  modes?: NightmareMode[];
  nightmareTemperature?: number;
  nirvanaTemperature?: number;
  maxTokens?: number;
  onModeComplete?: RunNightmareOptions["onModeComplete"];
}

export async function runEquilibrium(
  input: NormalizedInput,
  options: RunEquilibriumOptions
): Promise<EquilibriumResult> {
  const validated = NormalizedInputSchema.parse(input);
  const modes = options.modes ?? ([...NIGHTMARE_MODES] as NightmareMode[]);

  const nightmareOpts: RunNightmareOptions = {
    adapter: options.adapter,
    modes,
    ...(options.nightmareTemperature !== undefined && { temperature: options.nightmareTemperature }),
    ...(options.maxTokens !== undefined && { maxTokens: options.maxTokens }),
    ...(options.onModeComplete !== undefined && { onModeComplete: options.onModeComplete }),
  };
  const nightmare = await runNightmare(validated, nightmareOpts);

  const nirvanaOpts = {
    adapter: options.adapter,
    ...(options.nirvanaTemperature !== undefined && { temperature: options.nirvanaTemperature }),
    ...(options.maxTokens !== undefined && { maxTokens: options.maxTokens }),
  };
  const nirvana = await runNirvana(validated, nightmare, nirvanaOpts);

  return EquilibriumResultSchema.parse({
    input: validated,
    nightmare,
    nirvana,
    metadata: {
      version: VERSION,
      completedAt: new Date().toISOString(),
      adapterName: options.adapter.name,
      modesRun: modes,
    },
  });
}
