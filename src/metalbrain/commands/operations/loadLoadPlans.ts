import { listGeneratedRules } from "#metalbrain/commands/operations/listGeneratedRules.ts";
import { loadInstructionInputs } from "#metalbrain/commands/operations/loadInstructionInputs.ts";
import { locateInstruction } from "#metalbrain/commands/operations/locateInstruction.ts";
import { createLoadPlans } from "#metalbrain/runtimes";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { LoadPlan } from "#metalbrain/instructions";

/**
 * The load plan of each preferred runtime stating the files it loads, by
 * the runtime's name.
 */
export async function loadLoadPlans(
  source: ProjectSource,
): Promise<ReadonlyMap<string, LoadPlan>> {
  const [inputs, generated] = await Promise.all([
    loadInstructionInputs(source),
    listGeneratedRules(source),
  ]);

  return createLoadPlans({
    ...inputs,
    instructionFiles: inputs.agents.instructionFiles,
    generated,
    async locate(reference, file) {
      return locateInstruction(source, reference, file);
    },
  });
}
