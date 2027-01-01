import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import { formatCheckFailures } from "#tools/metalbrain/integration/utils/formatCheckFailures.ts";
import { loadProjectFunctions } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Runs every check metalbrain has on the staged agent files.
 *
 * @throws {Error} One fails, the message holding what each found.
 */
export async function checkAgentFiles(config: LoadedConfig): Promise<void> {
  const { checkProject } = await loadProjectFunctions(config, ["checkProject"]);

  const failures = await checkProject(await loadHostedProject(config));

  if (failures.length > 0) {
    throw new Error(formatCheckFailures(failures), {
      cause: failures.length === 1 ? failures[0]?.error : undefined,
    });
  }
}
