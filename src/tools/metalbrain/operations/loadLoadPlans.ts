import { loadLazy } from "#foundation/modules";
import { createLoadPlan, type LoadPlan } from "#metalbrain/instructions";
import { getAgentRuntimes } from "#tools/metalbrain/operations/getAgentRuntimes.ts";
import { listGeneratedRules } from "#tools/metalbrain/operations/listGeneratedRules.ts";
import { loadInstructionRegistry } from "#tools/metalbrain/operations/loadInstructionRegistry.ts";
import { locateInstruction } from "#tools/metalbrain/operations/locateInstruction.ts";
import type { LoadedConfig } from "#project/config";

/**
 * The load plan of each preferred runtime stating the files it loads, by the
 * runtime's name, read from the instruction files as installed.
 */
export async function loadLoadPlans(
  config: LoadedConfig,
): Promise<ReadonlyMap<string, LoadPlan>> {
  const { filesystem } = config.context;

  const { preferred = [], instructionFiles } = await config.resolve("agents");

  const plans = new Map<string, LoadPlan>();

  for (const { name, files } of await getAgentRuntimes(config)) {
    if (files === undefined || !preferred.some((agent) => agent === name)) {
      continue;
    }

    const listFiles = await loadLazy(files);

    plans.set(
      name,
      await createLoadPlan({
        filesystem,
        instructions: await loadInstructionRegistry(config),
        instructionFiles: await filesystem.glob(instructionFiles),
        harness: await listFiles(filesystem),
        generated: await listGeneratedRules(config),
        async locate(reference, file) {
          return locateInstruction(config, reference, file);
        },
      }),
    );
  }

  return plans;
}
