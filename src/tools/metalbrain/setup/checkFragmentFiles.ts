import { findMissingFragmentFiles } from "#metalbrain/instructions";
import { throwViolations } from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { addRuleCommand } from "#tools/metalbrain/constants";
import { loadAgentInputs } from "#tools/metalbrain/operations/loadAgentInputs.ts";
import type { LoadedConfig } from "#project/config";

/**
 * @throws {Error} A filled `@reference` block names a project file that
 * does not exist.
 */
export async function checkFragmentFiles(config: LoadedConfig): Promise<void> {
  const agents = await config.resolve("agents");

  if (!hasPreferredAgents(agents)) {
    return;
  }

  throwViolations(
    "Instruction fragments reference project files that do not exist; create each file or remove its fragment:",
    await findMissingFragmentFiles({
      ...(await loadAgentInputs(config)),
      instructionFiles: agents.instructionFiles,
      addRuleCommand,
    }),
  );
}
