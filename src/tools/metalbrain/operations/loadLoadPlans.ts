import { locateInstruction } from "#metalbrain/commands";
import { createLoadPlans } from "#metalbrain/runtimes";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { listGeneratedRules } from "#tools/metalbrain/operations/listGeneratedRules.ts";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import type { LoadPlan } from "#metalbrain/instructions";
import type { LoadedConfig } from "#project/config";

/**
 * The load plan of each preferred runtime stating the files it loads, by
 * the runtime's name.
 */
export async function loadLoadPlans(
  config: LoadedConfig,
): Promise<ReadonlyMap<string, LoadPlan>> {
  const [
    inputs,
    generated,
  ] = await Promise.all([loadAgentInputs(config), listGeneratedRules(config)]);

  return createLoadPlans({
    ...inputs,
    instructionFiles: inputs.agents.instructionFiles,
    generated,
    async locate(reference, file) {
      return locateInstruction(createProjectSource(config), reference, file);
    },
  });
}
